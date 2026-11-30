import { formatearSoles } from '../../../utilidades/comunes/formatos.js';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { descargarArchivo, guardarArchivo } from '../../../api/clienteHttp.js';
import { DOCUMENTO_GENERICO, LEYENDA_COMPROBANTE } from '../../../utilidades/comunes/catalogo-validaciones.js';
import { formatearFechaHora } from '../../../utilidades/comunes/fechas.js';

// 80 mm a 96 ppp: ancho real del rollo térmico definido para el comprobante.
const ANCHO_PAPEL = 302;

export default function ModalComprobante({ venta, alCerrar }) {
  const [error, fijarError] = useState('');
  const [pdf, fijarPdf] = useState(null);
  const [cargando, fijarCargando] = useState(true);
  const marcoImpresion = useRef(null);
  const numeroCompleto = `${venta.serie_comprobante}-${venta.numero_comprobante}`;
  const nombreArchivo = `${numeroCompleto}.pdf`;
  const esFactura = venta.tipo_comprobante === 'Factura';
  const enEfectivo = venta.metodo_pago === 'Efectivo';
  const identificado = venta.cliente_documento && venta.cliente_documento !== DOCUMENTO_GENERICO;
  const empresa = venta.negocio || {};
  const articulos = venta.articulos || [];
  const contenidoRef = useRef(null);
  const cuerpoRef = useRef(null);
  const papelRef = useRef(null);
  const [ajuste, fijarAjuste] = useState({ scale: 1, height: 'auto' });

  useEffect(() => {
    let activo = true;
    descargarArchivo(`/ventas/${venta.id_venta}/comprobante-pdf`)
      .then(({ blob: archivoBinario }) => { if (activo) fijarPdf(archivoBinario); })
      .catch((err) => { if (activo) fijarError(err.message || 'No se pudo preparar el PDF.'); })
      .finally(() => { if (activo) fijarCargando(false); });
    return () => { activo = false; };
  }, [venta.id_venta]);

  // Ajusta el comprobante a una sola vista (sin barra de desplazamiento) reduciendo la escala si no cabe.
  useLayoutEffect(() => {
    const ajustar = () => {
      const contenido = contenidoRef.current;
      const cuerpo = cuerpoRef.current;
      const papel = papelRef.current;
      if (!contenido || !cuerpo || !papel) return;
      // Alto ocupado por cabecera, avisos y botones (todo lo que no es el comprobante).
      const margenes = [...contenido.children]
        .filter((hijo) => hijo !== cuerpo)
        .reduce((acumulado, hijo) => acumulado + hijo.offsetHeight, 0);
      const estiloCss = getComputedStyle(cuerpo);
      const relleno = parseFloat(estiloCss.paddingTop) + parseFloat(estiloCss.paddingBottom);
      // Espacio real de la ventana: 94 % de la pantalla sin superar los márgenes del modal.
      const ventana = Math.min(window.innerHeight * 0.94, window.innerHeight - 56);
      const disponible = ventana - margenes - relleno;
      const altoNatural = papel.offsetHeight;
      const escala = Math.min(1, disponible / altoNatural);
      fijarAjuste({ scale: escala, height: Math.ceil(altoNatural * escala) });
    };
    ajustar();
    window.addEventListener('resize', ajustar);
    return () => window.removeEventListener('resize', ajustar);
  }, [venta, error]);

  const quitarMarcoImpresion = () => {
    if (!marcoImpresion.current) return;
    URL.revokeObjectURL(marcoImpresion.current.src);
    marcoImpresion.current.remove();
    marcoImpresion.current = null;
  };

  useEffect(() => quitarMarcoImpresion, []);

  // Carga el PDF en un marco oculto y abre el diálogo de impresión.
  const imprimirPdf = () => {
    if (!pdf) return;
    quitarMarcoImpresion();
    const marco = document.createElement('iframe');
    marco.title = 'Impresión del comprobante';
    marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    marco.onload = () => {
      marco.contentWindow.focus();
      marco.contentWindow.print();
    };
    marco.src = URL.createObjectURL(pdf);
    document.body.appendChild(marco);
    marcoImpresion.current = marco;
  };

  return (
    <div className="modal fade show d-block" role="dialog" aria-modal="true" aria-label="Comprobante de venta" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,.7)' }}>
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: 470 }}>
        <div ref={contenidoRef} className="modal-content border-0 shadow-lg" style={{ borderRadius: 14, maxHeight: '94vh', overflow: 'hidden' }}>
          <div className="modal-header py-2 px-3">
            <span className="small fw-bold">Comprobante {numeroCompleto}</span>
            <button type="button" className="btn-close" aria-label="Cerrar comprobante" onClick={alCerrar} />
          </div>
          {error && <div className="alert alert-danger m-2 small" role="alert">{error}</div>}
          <div ref={cuerpoRef} className="modal-body bg-light p-3" style={{ overflow: 'hidden', flex: '0 0 auto' }}>
            <div style={{ height: ajuste.height, display: 'flex', justifyContent: 'center' }}>
            <article ref={papelRef} className="bg-white text-dark shadow-sm px-2 py-3" style={{ width: ANCHO_PAPEL, flex: '0 0 auto', height: 'max-content', transform: `scale(${ajuste.scale})`, transformOrigin: 'top center', fontFamily: "'Courier New', Courier, monospace", fontSize: 11, lineHeight: 1.3 }}>
              <header className="text-center pb-2 border-bottom border-dark">
                <i className="bi bi-cart3" aria-label="Carrito ALTOKE" style={{ fontSize: 30 }} />
                <div className="fw-bold" style={{ fontSize: 14 }}>{empresa.nombre}</div>
                <div className="fw-bold">RUC: {empresa.ruc}</div>
                <div>{empresa.direccion}</div>
                {empresa.telefono && <div>Tel.: {empresa.telefono}</div>}
              </header>
              <div className="text-center fw-bold py-2 border-bottom border-dark">
                <div style={{ fontSize: 16 }}>COMPROBANTE DE VENTA</div>
                <div style={{ fontSize: 14 }}>{venta.tipo_comprobante} {numeroCompleto}</div>
              </div>
              <div className="py-2 border-bottom">
                <div>Fecha: {formatearFechaHora(venta.fecha_hora_fin)}</div>
                <div>Cajero: {venta.cajero_nombre || venta.nom_usuario}</div>
                <div>Caja: CAJA 01 - Principal</div>
              </div>
              <div className="py-2 border-bottom border-dark" style={{ overflowWrap: 'anywhere' }}>
                <div>{esFactura ? 'Razón social' : 'Cliente'}: {venta.cliente_nombre}</div>
                {identificado && <div>{venta.cliente_tipo_documento}: {venta.cliente_documento}</div>}
              </div>
              <div className="d-flex justify-content-between fw-bold py-2 border-bottom"><span>CANT. / DESCRIPCIÓN</span><span>IMPORTE</span></div>
              {articulos.map((articulo, posicion) => (
                <div key={articulo.id_detalle || posicion} className="d-flex gap-2 py-1">
                  <span style={{ width: 18, flexShrink: 0 }}>{articulo.cantidad}</span>
                  <div style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                    <div>{articulo.producto_nombre || articulo.nombre || 'Producto'}</div>
                    <div style={{ fontSize: 11 }}>P. unitario: {formatearSoles(articulo.precio_unitario)}</div>
                  </div>
                  <span className="text-end" style={{ minWidth: 49 }}>{Number(articulo.subtotal).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-top pt-2">
                <div className="d-flex justify-content-between"><span>Op. gravada</span><span>{formatearSoles(venta.subtotal)}</span></div>
                <div className="d-flex justify-content-between"><span>IGV (18 %)</span><span>{formatearSoles(venta.monto_igv)}</span></div>
                <div className="d-flex justify-content-between fw-bold border-top border-bottom border-dark py-2 my-2" style={{ fontSize: 14 }}><span>TOTAL A PAGAR</span><span>{formatearSoles(venta.total)}</span></div>
                <div>Método de pago: {venta.metodo_pago}</div>
                <div>Monto pagado: {formatearSoles(venta.monto_recibido)}</div>
                {enEfectivo && <div>Vuelto: {formatearSoles(venta.vuelto)}</div>}
                <div className="mt-1">Productos: {articulos.length}　Unidades: {articulos.reduce((acumulado, articulo) => acumulado + Number(articulo.cantidad), 0)}</div>
              </div>
              <footer className="text-center border-top mt-2 pt-2">
                <div className="fw-bold">¡GRACIAS POR SU COMPRA!</div>
                <div className="fw-bold mt-1">{LEYENDA_COMPROBANTE}</div>
              </footer>
            </article>
            </div>
          </div>
          <div className="modal-footer gap-1 py-2">
            <button type="button" className="btn btn-sm btn-light border" disabled={!pdf} onClick={() => guardarArchivo(pdf, nombreArchivo)}>Descargar PDF</button>
            <button type="button" className="btn btn-sm boton-dorado" disabled={!pdf} onClick={imprimirPdf}>{cargando ? 'Preparando…' : 'Imprimir'}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
