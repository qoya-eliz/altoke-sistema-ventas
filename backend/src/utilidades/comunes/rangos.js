// Rangos de acceso rápido de los reportes (backend y frontend), en hora de Lima.
import { hoyEnLima } from './catalogo-validaciones.js';

export const RANGOS_RAPIDOS = Object.freeze([
  { clave: 'hoy', texto: 'Hoy', criterio: 'Hoy' },
  { clave: 'semana', texto: 'Esta semana', criterio: 'Semana' },
  { clave: 'quincena', texto: 'Esta quincena', criterio: 'Quincena' },
  { clave: 'mes', texto: 'Este mes', criterio: 'Mes' },
  { clave: 'mesAnterior', texto: 'Mes anterior', criterio: 'Mes anterior' },
  { clave: 'ultimosDosMeses', texto: 'Últimos 2 meses', criterio: 'Últimos 2 meses' },
  { clave: 'anio', texto: 'Este año', criterio: 'Año' },
]);

// Rango de un acceso rápido hasta hoy. Devuelve { desde, hasta }.
export function calcularRangoRapido(clave, hoy = hoyEnLima()) {
  const [anio, mes, dia] = hoy.split('-').map(Number);
  const fecha = (a, m, d) => new Date(Date.UTC(a, m - 1, d)).toISOString().slice(0, 10);
  const diasDesdeLunes = (new Date(`${hoy}T00:00:00Z`).getUTCDay() + 6) % 7;
  switch (clave) {
    case 'hoy':
      return { desde: hoy, hasta: hoy };
    case 'semana':
      return { desde: fecha(anio, mes, dia - diasDesdeLunes), hasta: hoy };
    case 'quincena':
      return { desde: fecha(anio, mes, dia <= 15 ? 1 : 16), hasta: hoy };
    case 'mes':
      return { desde: fecha(anio, mes, 1), hasta: hoy };
    case 'mesAnterior':
      return { desde: fecha(anio, mes - 1, 1), hasta: fecha(anio, mes, 0) };
    case 'ultimosDosMeses':
      return { desde: fecha(anio, mes - 1, 1), hasta: hoy };
    case 'anio':
      return { desde: fecha(anio, 1, 1), hasta: hoy };
    case 'todo':
      return { desde: '', hasta: '' };
    default:
      return null;
  }
}

// Criterio del periodo según las fechas elegidas.
export function criterioDelPeriodo({ desde, hasta }) {
  const coincide = RANGOS_RAPIDOS.find(({ clave }) => {
    const rango = calcularRangoRapido(clave);
    return rango.desde === desde && rango.hasta === hasta;
  });
  return coincide?.criterio || 'Personalizado';
}
