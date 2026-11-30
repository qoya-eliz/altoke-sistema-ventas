// Controles de las barras de filtros de los reportes.
import { hoyEnLima } from '../../utilidades/comunes/catalogo-validaciones.js';
import { RANGOS_RAPIDOS, calcularRangoRapido } from '../../utilidades/comunes/rangos.js';

export function Campo({ etiqueta, children }) {
  return (
    <div className="col-6 col-md-2">
      <label className="form-label small fw-semibold text-muted mb-1 w-100">
        {etiqueta}
        {children}
      </label>
    </div>
  );
}

export function Selector({ etiqueta, valor, onChange, opciones }) {
  return (
    <Campo etiqueta={etiqueta}>
      <select className="form-select form-select-sm mt-1" value={valor} onChange={(e) => onChange(e.target.value)}>
        {opciones.map(([valorOpcion, texto]) => (
          <option key={valorOpcion} value={valorOpcion}>
            {texto}
          </option>
        ))}
      </select>
    </Campo>
  );
}

export function BotonRestablecer({ onClick }) {
  return (
    <button type="button" className="btn btn-sm btn-light border ms-auto" onClick={onClick} title="Restablecer filtros" aria-label="Restablecer filtros">
      <i className="bi bi-arrow-counterclockwise"></i>
    </button>
  );
}

// Fechas Desde y Hasta con accesos rápidos.
export function RangoFechas({ filtros, cambiarFiltro, cambiarFiltros, restablecer, opcional = false }) {
  const rapidos = opcional ? [{ clave: 'todo', texto: 'Todo' }, ...RANGOS_RAPIDOS] : RANGOS_RAPIDOS;
  const rangoActivo = rapidos.find((r) => {
    const rango = calcularRangoRapido(r.clave);
    return rango.desde === filtros.desde && rango.hasta === filtros.hasta;
  })?.clave;
  const hoy = hoyEnLima();

  return (
    <>
      <Campo etiqueta={opcional ? 'Desde (opcional)' : 'Desde'}>
        <input
          type="date"
          className="form-control form-control-sm mt-1"
          value={filtros.desde}
          max={filtros.hasta || hoy}
          onChange={(e) => cambiarFiltro('desde', e.target.value)}
        />
      </Campo>
      <Campo etiqueta={opcional ? 'Hasta (opcional)' : 'Hasta'}>
        <input
          type="date"
          className="form-control form-control-sm mt-1"
          value={filtros.hasta}
          min={filtros.desde || undefined}
          max={hoy}
          onChange={(e) => cambiarFiltro('hasta', e.target.value)}
        />
      </Campo>
      <div className="col-md-8">
        <span className="form-label small fw-semibold text-muted mb-1 d-block">Acceso rápido</span>
        <div className="d-flex flex-wrap gap-1">
          {rapidos.map((r) => (
            <button
              key={r.clave}
              type="button"
              className={`btn btn-sm ${rangoActivo === r.clave ? 'boton-granate' : 'btn-light border'}`}
              onClick={() => cambiarFiltros(calcularRangoRapido(r.clave))}
            >
              {r.texto}
            </button>
          ))}
          <BotonRestablecer onClick={restablecer} />
        </div>
      </div>
    </>
  );
}
