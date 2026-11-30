import { INDICADORES } from '../../utilidades/comunes/tipos-reporte.js';
import { BotonRestablecer, RangoFechas, Selector } from './CamposFiltro.jsx';

const AGRUPACIONES = [['dia', 'Día'], ['mes', 'Mes']];
const CANTIDADES = [['5', 'Top 5'], ['10', 'Top 10'], ['todos', 'Todos']];

// Par Mes y Año de un extremo del VPV; al cambiar el año se ajusta el mes.
function MesAnio({ titulo, extremo, valor, meses, cambiar }) {
  const anios = [...new Set(meses.map((m) => m.anio))];
  const delAnio = (anio) => meses.filter((m) => m.anio === anio);
  const cambiarAnio = (anio) => {
    const validos = delAnio(anio);
    const respaldo = extremo === 'desde' ? validos[0] : validos.at(-1);
    cambiar({ anio, mes: (validos.find((m) => m.mes === valor.mes) || respaldo).mes });
  };

  return (
    <>
      <Selector
        etiqueta={`${titulo}: Mes`}
        valor={valor?.mes || ''}
        onChange={(mes) => cambiar({ anio: valor.anio, mes })}
        opciones={valor ? delAnio(valor.anio).map((m) => [m.mes, m.nombre]) : [['', 'Sin meses con ventas']]}
      />
      <Selector
        etiqueta="Año"
        valor={valor?.anio || ''}
        onChange={cambiarAnio}
        opciones={valor ? anios.map((anio) => [anio, anio]) : [['', '—']]}
      />
    </>
  );
}

function FiltrosVpv({ filtros, cambiarFiltros, restablecer, opciones }) {
  const meses = opciones?.meses || [];
  // Sin elección del usuario se muestran los meses que usa el servidor.
  const elegido = (extremo) =>
    filtros[`mes_${extremo}`]
      ? { mes: filtros[`mes_${extremo}`], anio: filtros[`anio_${extremo}`] }
      : opciones?.[extremo];
  const cambiar = (extremo, valor) => {
    const completos = { desde: elegido('desde'), hasta: elegido('hasta'), [extremo]: valor };
    cambiarFiltros({
      mes_desde: completos.desde.mes,
      anio_desde: completos.desde.anio,
      mes_hasta: completos.hasta.mes,
      anio_hasta: completos.hasta.anio,
    });
  };

  return (
    <fieldset className="col-12">
      <legend className="small fw-bold mb-1">Meses a comparar</legend>
      <div className="row g-2 align-items-end">
        <MesAnio titulo="Desde" extremo="desde" valor={elegido('desde')} meses={meses} cambiar={(v) => cambiar('desde', v)} />
        <MesAnio titulo="Hasta" extremo="hasta" valor={elegido('hasta')} meses={meses} cambiar={(v) => cambiar('hasta', v)} />
        <div className="col d-flex">
          <BotonRestablecer onClick={restablecer} />
        </div>
      </div>
    </fieldset>
  );
}

// Pestañas de los indicadores; cada una muestra solo sus filtros.
export default function FiltrosIndicadores({ pestana, fijarPestana, opciones, ...controles }) {
  const { filtros, cambiarFiltro } = controles;
  const cajeros = opciones.ta?.cajeros || [];

  return (
    <>
      <ul className="nav nav-tabs mb-3" role="tablist">
        {INDICADORES.map((i) => (
          <li key={i.id} className="nav-item" role="presentation">
            <button
              type="button"
              role="tab"
              aria-selected={pestana === i.id}
              className={`nav-link small ${pestana === i.id ? 'active fw-bold' : 'text-muted'}`}
              onClick={() => fijarPestana(i.id)}
            >
              {i.nombre}
            </button>
          </li>
        ))}
      </ul>
      <div className="row g-2 align-items-end">
        {pestana === 'vpv' ? (
          <FiltrosVpv {...controles} opciones={opciones.vpv} />
        ) : (
          <RangoFechas {...controles} />
        )}
        {pestana === 'ta' && (
          <Selector
            etiqueta="Ver por"
            valor={filtros.ver_por}
            onChange={(v) => cambiarFiltro('ver_por', v)}
            opciones={AGRUPACIONES}
          />
        )}
        {pestana === 'ta' && (
          <Selector
            etiqueta="Cajero (opcional)"
            valor={filtros.id_usuario}
            onChange={(v) => cambiarFiltro('id_usuario', v)}
            opciones={[['', 'Todos'], ...cajeros.map((c) => [String(c.id_usuario), c.nombre])]}
          />
        )}
        {pestana === 'idp' && (
          <Selector
            etiqueta="Mostrar"
            valor={filtros.mostrar}
            onChange={(v) => cambiarFiltro('mostrar', v)}
            opciones={CANTIDADES}
          />
        )}
      </div>
    </>
  );
}
