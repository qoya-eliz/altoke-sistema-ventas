import { LIMITES } from '../../utilidades/comunes/catalogo-validaciones.js';
import { Campo, RangoFechas, Selector } from './CamposFiltro.jsx';
import { RANGO_OPCIONAL } from './configuracionReportes.js';

// Barra de filtros: fechas y accesos rápidos comunes, más los campos de cada tipo.
export default function FiltrosReporte({
  tipo,
  filtros,
  cambiarFiltro,
  cambiarFiltros,
  restablecer,
  categorias,
}) {
  return (
    <div className="row g-2 align-items-end">
      <RangoFechas
        filtros={filtros}
        cambiarFiltro={cambiarFiltro}
        cambiarFiltros={cambiarFiltros}
        restablecer={restablecer}
        opcional={RANGO_OPCIONAL.includes(tipo)}
      />

      {tipo === 'comprobantes' && (
        <Campo etiqueta="N.° de comprobante">
          <input
            type="search"
            className="form-control form-control-sm mt-1"
            placeholder="Ej. B001-00000012"
            maxLength={LIMITES.busqueda}
            value={filtros.numero}
            onChange={(e) => cambiarFiltro('numero', e.target.value)}
          />
        </Campo>
      )}

      {tipo === 'eliminados' && (
        <Selector
          etiqueta="Tabla"
          valor={filtros.tabla}
          onChange={(v) => cambiarFiltro('tabla', v)}
          opciones={[
            ['', 'Todas'],
            ['categorias', 'Categorías'],
            ['clientes', 'Clientes'],
            ['productos', 'Productos'],
            ['usuarios', 'Usuarios'],
          ]}
        />
      )}

      {tipo === 'ingresos' && (
        <Selector
          etiqueta="Categoría"
          valor={filtros.id_categoria}
          onChange={(v) => cambiarFiltro('id_categoria', v)}
          opciones={[['', 'Todas'], ...categorias.map((c) => [String(c.id_categoria), c.nombre])]}
        />
      )}
    </div>
  );
}
