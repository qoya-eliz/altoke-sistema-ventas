import { useState } from 'react';
import { INDICADORES, TIPOS_REPORTE } from '../../utilidades/comunes/tipos-reporte.js';
import ModalComprobante from '../ventas/componentes/ModalComprobante.jsx';
import apiVentas from '../ventas/ventas.api.js';
import FiltrosIndicadores from './FiltrosIndicadores.jsx';
import FiltrosReporte from './FiltrosReporte.jsx';
import VistaReporte from './VistaReporte.jsx';
import useReportes from './useReportes.js';

// Pantalla única de reportes: 1) tipo de reporte, 2) filtros del reporte,
// 3) vista previa (resumen y tablas) y exportación a PDF.
export default function PaginaReportes() {
  const {
    tipo,
    fijarTipo,
    pestana,
    fijarPestana,
    incluidos,
    alternarIncluido,
    opciones,
    filtros,
    cambiarFiltro,
    cambiarFiltros,
    restablecerFiltros,
    reporte,
    cargando,
    error,
    avisoExportacion,
    exportando,
    exportarPdf,
    categorias,
  } = useReportes();
  const [comprobante, fijarComprobante] = useState(null);
  const [errorComprobante, fijarErrorComprobante] = useState('');
  const esIndicadores = tipo === 'indicadores';
  const controles = { filtros, cambiarFiltro, cambiarFiltros, restablecer: restablecerFiltros };

  const verComprobante = async (id_venta) => {
    fijarErrorComprobante('');
    try {
      const respuesta = await apiVentas.obtener(id_venta);
      fijarComprobante(respuesta.data?.datos || null);
    } catch (err) {
      fijarErrorComprobante(err.message || 'No se pudo abrir el comprobante.');
    }
  };

  return (
    <div className="contenido-pagina pagina-reportes">
      {/* 1. Tipo de reporte */}
      <div className="tarjeta-filtros">
        <label className="form-label small fw-semibold text-muted mb-1" htmlFor="tipoReporte">
          Tipo de reporte
        </label>
        <select
          id="tipoReporte"
          className="form-select"
          value={tipo}
          onChange={(e) => fijarTipo(e.target.value)}
        >
          {TIPOS_REPORTE.map((t) => (
            <option key={t.tipo} value={t.tipo}>
              {t.titulo}
            </option>
          ))}
        </select>
      </div>

      {/* 2. Filtros del reporte seleccionado */}
      <div className="tarjeta-filtros franja-filtros">
        <div className="small fw-bold mb-2" style={{ color: '#45131a' }}>
          Filtros
        </div>
        {esIndicadores ? (
          <FiltrosIndicadores {...controles} pestana={pestana} fijarPestana={fijarPestana} opciones={opciones} />
        ) : (
          <FiltrosReporte {...controles} tipo={tipo} categorias={categorias} />
        )}
      </div>

      {/* 3. Vista previa */}
      <div className="tarjeta-contenido">
        <div className="d-flex justify-content-between align-items-start mb-3 gap-2">
          <div>
            <h6 className="fw-bold m-0" style={{ color: '#1A1A1A' }}>
              {TIPOS_REPORTE.find((t) => t.tipo === tipo)?.titulo}
            </h6>
            <small className="text-muted">
              {cargando ? 'Actualizando vista previa…' : 'Vista previa · se actualiza al cambiar los filtros'}
            </small>
          </div>
          {tipo !== 'comprobantes' && (
            <div className="d-flex flex-wrap justify-content-end align-items-center gap-3">
              {esIndicadores && (
                <div className="d-flex flex-wrap align-items-center gap-2 small" role="group" aria-label="Incluir en el PDF">
                  <span className="fw-semibold text-muted">Incluir en el PDF:</span>
                  {INDICADORES.map((i) => (
                    <label key={i.id} className="form-check-label d-flex align-items-center gap-1" title={i.nombre}>
                      <input
                        type="checkbox"
                        className="form-check-input m-0"
                        checked={incluidos[i.id]}
                        onChange={() => alternarIncluido(i.id)}
                      />
                      {i.sigla}
                    </label>
                  ))}
                </div>
              )}
              <button
                type="button"
                className="btn boton-granate btn-sm d-flex align-items-center gap-1"
                onClick={exportarPdf}
                disabled={exportando || (!esIndicadores && !reporte)}
              >
                <i className="bi bi-file-earmark-pdf"></i>
                <span>{exportando ? 'Generando…' : 'Exportar PDF'}</span>
              </button>
            </div>
          )}
        </div>

        {avisoExportacion && (
          <div className="alert alert-secondary py-2 small" role="alert">
            {avisoExportacion}
          </div>
        )}

        {(error || errorComprobante) && (
          <div className="alert alert-secondary py-2 small" role="alert">
            {error || errorComprobante}
          </div>
        )}

        {!reporte && !error ? (
          <div className="text-center py-5">
            <div className="spinner-border text-secondary" role="status"></div>
            <div className="small text-muted mt-2">Generando reporte…</div>
          </div>
        ) : (
          reporte && (
            <div style={{ opacity: cargando ? 0.6 : 1, transition: 'opacity 0.15s' }}>
              <VistaReporte reporte={reporte} alVerDetalle={verComprobante} />
            </div>
          )
        )}
      </div>

      {comprobante && <ModalComprobante venta={comprobante} alCerrar={() => fijarComprobante(null)} />}
    </div>
  );
}
