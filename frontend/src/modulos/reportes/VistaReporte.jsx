import {
  BORDE_NEUTRO, COLORES_REPORTE, GRANATE, LEYENDA_COLORES, TEXTO_REPORTE,
} from '../../utilidades/comunes/colores.js';
import { esNumerico, formatearValor } from './configuracionReportes.js';

const negro = { color: TEXTO_REPORTE };

// Fondo según el concepto; el borde va en la primera celda.
const estilo = (marca, primera = false) => {
  const color = COLORES_REPORTE[marca];
  if (!color) return negro;
  return {
    ...negro,
    backgroundColor: color.fondo,
    ...(primera ? { borderLeft: `4px solid ${color.borde}` } : {}),
  };
};

function marcaFila(resaltado, indice) {
  if (indice === resaltado?.verde) return 'maximo';
  if (indice === resaltado?.rojo) return 'minimo';
  return null;
}

function TarjetasResumen({ resumen }) {
  return (
    <>
      <div className="row g-3 mb-2">
        {resumen.map((tarjeta) => {
          const color = COLORES_REPORTE[tarjeta.marca];
          return (
            <div key={tarjeta.etiqueta} className="col-6 col-lg-3">
              <div
                className="tarjeta-metrica h-100"
                style={{
                  ...negro,
                  backgroundColor: color?.fondo,
                  border: `1px solid ${BORDE_NEUTRO}`,
                  borderLeft: `4px solid ${color?.borde}`,
                }}
              >
                <span className="etiqueta-metrica" style={negro}>{tarjeta.etiqueta}</span>
                <div className="fw-bold mt-1" style={{ fontSize: '1.05rem', overflowWrap: 'anywhere' }}>
                  {tarjeta.valor}
                </div>
                {tarjeta.detalle && (
                  <small className="d-block" style={{ overflowWrap: 'anywhere' }}>
                    {[tarjeta.comprobante, tarjeta.detalle].filter(Boolean).join(' · ')}
                  </small>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <small className="d-block mb-3" style={negro}>{LEYENDA_COLORES}</small>
    </>
  );
}

// La etiqueta del cierre ocupa las columnas previas al primer valor.
function FilaCierre({ columnas, cierre }) {
  const primera = columnas.findIndex((c) => cierre.valores[c.clave] !== undefined);
  const desde = primera < 0 ? columnas.length : primera;
  return (
    <tr className="fw-bold">
      <td colSpan={desde} className="text-end" style={estilo(cierre.marca, true)}>{cierre.etiqueta}</td>
      {columnas.slice(desde).map((c) => (
        <td key={c.titulo} className={esNumerico(c.tipo) ? 'text-end' : ''} style={estilo(cierre.marca)}>
          {cierre.valores[c.clave]}
        </td>
      ))}
    </tr>
  );
}

function TablaReporte({ tabla, alVerDetalle }) {
  const { columnas, filas, resaltado } = tabla;
  return (
    <div className="mb-4">
      {tabla.titulo && <h6 className="small fw-bold mb-1" style={negro}>{tabla.titulo}</h6>}
      <div className="table-responsive" style={{ maxHeight: 640, overflowY: 'auto' }}>
        <table className="table align-middle mb-0" style={{ fontSize: '0.84rem' }}>
          <thead style={{ position: 'sticky', top: 0, zIndex: 1 }}>
            <tr>
              {columnas.map((c) => (
                <th
                  key={c.titulo}
                  className={esNumerico(c.tipo) ? 'text-end' : ''}
                  style={{ backgroundColor: GRANATE, color: '#FFFFFF', whiteSpace: 'nowrap' }}
                >
                  {c.titulo.toUpperCase()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((fila, indice) => (
              <tr key={indice}>
                {columnas.map((c, posicion) => (
                  <td
                    key={c.titulo}
                    className={`${esNumerico(c.tipo) ? 'text-end' : ''} ${['moneda', 'importe'].includes(c.tipo) ? 'fw-semibold' : ''}`}
                    style={estilo(marcaFila(resaltado, indice), posicion === 0)}
                  >
                    {c.tipo === 'detalle' ? (
                      <button
                        type="button"
                        className="btn btn-sm btn-light border py-0 px-2 d-inline-flex align-items-center gap-1 text-nowrap"
                        onClick={() => alVerDetalle(fila[c.clave])}
                      >
                        <i className="bi bi-eye" aria-hidden="true"></i>
                        <span>Ver detalle</span>
                      </button>
                    ) : (
                      formatearValor(fila[c.clave], c.tipo)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {tabla.cierre && (
            <tfoot>
              {tabla.cierre.map((c) => (
                <FilaCierre key={c.etiqueta} columnas={columnas} cierre={c} />
              ))}
            </tfoot>
          )}
        </table>
      </div>
      {!tabla.sinConteo && <small style={negro}>{filas.length} registro(s)</small>}
    </div>
  );
}

export default function VistaReporte({ reporte, alVerDetalle }) {
  const esIndicadores = reporte.tipo === 'indicadores';
  return reporte.secciones.map((seccion) => (
    <div key={seccion.id} className={esIndicadores ? 'border rounded-3 p-3 mb-3' : ''} style={negro}>
      {seccion.titulo && (
        <h6 className="fw-bold mb-1" style={negro}>
          {seccion.titulo}
        </h6>
      )}
      {seccion.pregunta && <p className="fw-semibold mb-1">{seccion.pregunta}</p>}
      {seccion.lectura && <p className="small mb-1">{seccion.lectura}</p>}
      {seccion.formula && <small className="d-block" style={{ fontSize: '0.72rem' }}>{seccion.formula}</small>}
      {seccion.subtitulo && <small className="d-block">{seccion.subtitulo}</small>}
      {seccion.nota && <small className="d-block mt-1">{seccion.nota}</small>}
      <div className="mt-2">
        {seccion.mensaje && <div className="alert alert-light border small py-2" style={negro}>{seccion.mensaje}</div>}
        {seccion.resumen?.length > 0 && <TarjetasResumen resumen={seccion.resumen} />}
        {seccion.tablas.filter((t) => t.filas.length).map((tabla, i) => (
          <TablaReporte key={i} tabla={tabla} alVerDetalle={alVerDetalle} />
        ))}
      </div>
    </div>
  ));
}
