const PDFDocument = require('pdfkit');
const { formatearFechaHora } = require('../utilidades/comunes/fechas.js');
const { DOCUMENTO_GENERICO, LEYENDA_COMPROBANTE } = require('../utilidades/comunes/catalogo-validaciones.js');

const { formatearSoles } = require('../utilidades/comunes/formatos.js');
const trazoCarrito = 'M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .49.598l-1 5a.5.5 0 0 1-.465.401l-9.397.472L4.415 11H13a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5M3.102 4l.84 4.479 9.144-.459L13.89 4zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4m7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4m-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2m7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2';

function dibujarComprobante(documentoPdf, venta) {
  const izquierda = 12, anchura = 202.77;
  let y = 12;
  const escribirTexto = (valor, tamano = 8, enNegrita = false, alineacion = 'left') => {
    documentoPdf.font(enNegrita ? 'Courier-Bold' : 'Courier').fontSize(tamano);
    documentoPdf.text(String(valor), izquierda, y, { width: anchura, align: alineacion });
    y = documentoPdf.y + 3;
  };
  const renglon = () => {
    y += 4;
    documentoPdf.moveTo(izquierda, y).lineTo(izquierda + anchura, y).lineWidth(0.5).stroke();
    y += 7;
  };
  const parDatos = (etiqueta, valor, tamano = 8, enNegrita = false) => {
    documentoPdf.font(enNegrita ? 'Courier-Bold' : 'Courier').fontSize(tamano);
    const anchoValor = Math.max(65, documentoPdf.widthOfString(valor) + 2);
    documentoPdf.text(etiqueta, izquierda, y, { width: anchura - anchoValor - 4 });
    const inferior = documentoPdf.y;
    documentoPdf.text(valor, izquierda + anchura - anchoValor, y, { width: anchoValor, align: 'right' });
    y = Math.max(inferior, documentoPdf.y) + 3;
  };
  const esFactura = venta.tipo_comprobante === 'Factura';
  const enEfectivo = venta.metodo_pago === 'Efectivo';
  const empresa = venta.negocio;
  documentoPdf.save().translate((226.77 - 28) / 2, y).scale(28 / 16).path(trazoCarrito).fill('black').restore();
  y += 34;
  escribirTexto(empresa.nombre, 11, true, 'center');
  escribirTexto(`RUC: ${empresa.ruc}`, 8, true, 'center');
  escribirTexto(empresa.direccion, 8, false, 'center');
  if (empresa.telefono) escribirTexto(`Tel.: ${empresa.telefono}`, 8, false, 'center');
  renglon();
  escribirTexto('COMPROBANTE DE VENTA', 13, true, 'center');
  escribirTexto(`${venta.tipo_comprobante} ${venta.serie_comprobante}-${venta.numero_comprobante}`, 11, true, 'center');
  renglon();
  escribirTexto(`Fecha: ${formatearFechaHora(venta.fecha_hora_fin)}`);
  escribirTexto(`Cajero: ${venta.cajero_nombre || venta.nom_usuario}`);
  escribirTexto('Caja: CAJA 01 - Principal');
  renglon();
  escribirTexto(`${esFactura ? 'Razón social' : 'Cliente'}: ${venta.cliente_nombre}`);
  if (venta.cliente_documento && venta.cliente_documento !== DOCUMENTO_GENERICO) escribirTexto(`${venta.cliente_tipo_documento}: ${venta.cliente_documento}`);
  renglon();
  parDatos('CANT. / DESCRIPCIÓN', 'IMPORTE', 7, true);
  for (const articulo of venta.articulos || []) {
    y += 5;
    documentoPdf.font('Courier').fontSize(8);
    documentoPdf.text(String(articulo.cantidad), izquierda, y, { width: 15 });
    documentoPdf.text(articulo.producto_nombre || articulo.nombre || 'Producto', izquierda + 19, y, { width: 132 });
    const inferior = documentoPdf.y;
    documentoPdf.text(Number(articulo.subtotal).toFixed(2), izquierda + 153, y, { width: anchura - 153, align: 'right' });
    y = Math.max(inferior, documentoPdf.y) + 2;
    documentoPdf.fontSize(7).text(`P. unitario: ${formatearSoles(articulo.precio_unitario)}`, izquierda + 19, y, { width: anchura - 19 });
    y = documentoPdf.y + 3;
  }
  renglon();
  parDatos('Op. gravada', formatearSoles(venta.subtotal));
  parDatos('IGV (18 %)', formatearSoles(venta.monto_igv));
  renglon();
  parDatos('TOTAL A PAGAR', formatearSoles(venta.total), 11, true);
  renglon();
  escribirTexto(`Método de pago: ${venta.metodo_pago}`);
  escribirTexto(`Monto pagado: ${formatearSoles(venta.monto_recibido)}`);
  if (enEfectivo) escribirTexto(`Vuelto: ${formatearSoles(venta.vuelto)}`);
  escribirTexto(`Productos: ${venta.articulos.length}    Unidades: ${venta.articulos.reduce((acumulado, articulo) => acumulado + Number(articulo.cantidad), 0)}`);
  renglon();
  escribirTexto('¡GRACIAS POR SU COMPRA!', 9, true, 'center');
  escribirTexto(LEYENDA_COMPROBANTE, 8, true, 'center');
  return y;
}

function generarComprobantePdf(venta) {
  // Medir antes de generar: permite nombres largos y cualquier cantidad de productos.
  const medicion = new PDFDocument({ size: [226.77, 50000], margin: 12 });
  medicion.on('data', () => {});
  const altura = Math.ceil(dibujarComprobante(medicion, venta) + 16);
  medicion.end();
  return new Promise((resolver, rechazar) => {
    const documentoPdf = new PDFDocument({ size: [226.77, altura], margin: 12 });
    const fragmentos = [];
    documentoPdf.on('data', (fragmento) => fragmentos.push(fragmento));
    documentoPdf.on('end', () => resolver(Buffer.concat(fragmentos)));
    documentoPdf.on('error', rechazar);
    dibujarComprobante(documentoPdf, venta);
    documentoPdf.end();
  });
}

module.exports = { generarComprobantePdf };
