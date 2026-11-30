// Filtros iniciales, rangos rápidos y formatos de los reportes.
import { errorFecha, MENSAJES } from '../../utilidades/comunes/catalogo-validaciones.js';
import { formatearFecha, formatearFechaHora, formatearHora } from '../../utilidades/comunes/fechas.js';
import { calcularRangoRapido } from '../../utilidades/comunes/rangos.js';
import { MENSAJES_INDICADORES } from '../../utilidades/comunes/tipos-reporte.js';
import {
  formatearDuracion, formatearImporte, formatearPorcentaje, formatearSoles,
} from '../../utilidades/comunes/formatos.js';

// Filtros iniciales de cada reporte.
export function filtrosIniciales() {
  const esteMes = calcularRangoRapido('mes');
  return {
    comprobantes: { ...esteMes, numero: '' },
    fechas: calcularRangoRapido('hoy'),
    // Un grupo de filtros por pestaña.
    indicadores: {
      ta: { ...esteMes, ver_por: 'dia', id_usuario: '' },
      tpp: { ...esteMes },
      vpv: { mes_desde: '', anio_desde: '', mes_hasta: '', anio_hasta: '' },
      idp: { ...esteMes, mostrar: '10' },
    },
    extremos: calcularRangoRapido('hoy'),
    eliminados: { desde: '', hasta: '', tabla: '' },
    ingresos: { ...esteMes, id_categoria: '' },
  };
}

// Reportes cuyo rango de fechas es opcional (vacío = todos los registros).
export const RANGO_OPCIONAL = ['comprobantes', 'eliminados'];

// Mensaje de error del rango de fechas, o '' si es válido (mismo criterio del servidor).
export function errorDeFechas({ desde, hasta }) {
  const invalida = [desde, hasta].filter(Boolean).map((valor) => errorFecha(valor)).find(Boolean);
  if (invalida) return invalida;
  return desde && hasta && desde > hasta ? MENSAJES.rangoFechas : '';
}

// Error de los filtros de una pestaña de indicadores, o ''.
export function errorDeIndicador(id, filtros) {
  if (id !== 'vpv') return errorDeFechas(filtros);
  const clave = (extremo) => `${filtros[`anio_${extremo}`]}-${filtros[`mes_${extremo}`].padStart(2, '0')}`;
  return filtros.mes_desde && clave('desde') > clave('hasta') ? MENSAJES_INDICADORES.rangoMeses : '';
}

// Parámetros del servidor: cada filtro lleva el prefijo de su indicador.
export function parametrosIndicadores(porPestana, ids) {
  const filtros = ids.flatMap((id) =>
    Object.entries(porPestana[id]).map(([clave, valor]) => [`${id}_${clave}`, valor]),
  );
  return { secciones: ids.join(','), ...Object.fromEntries(filtros) };
}

export function formatearValor(valor, tipo) {
  if (valor === null || valor === undefined || valor === '') {
    return '—';
  }
  switch (tipo) {
    case 'moneda':
      return formatearSoles(valor);
    case 'importe':
      return formatearImporte(valor);
    case 'entero':
      return String(Math.round(Number(valor)));
    case 'decimal':
      return Number(valor).toFixed(1);
    case 'decimal2':
      return Number(valor).toFixed(2);
    case 'fecha':
      return formatearFecha(valor);
    case 'hora':
      return formatearHora(valor);
    case 'porcentaje':
      return formatearPorcentaje(valor);
    case 'duracion':
      return formatearDuracion(valor);
    case 'fechaHora':
      return formatearFechaHora(valor);
    default:
      return String(valor);
  }
}

export const esNumerico = (tipo) =>
  ['moneda', 'importe', 'entero', 'decimal', 'decimal2', 'porcentaje', 'duracion'].includes(tipo);

