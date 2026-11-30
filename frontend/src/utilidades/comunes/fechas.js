// Formato de fechas en hora de Lima (backend y frontend).
export const ZONA_HORARIA = 'America/Lima';
export const DESFASE_HORARIO = '-05:00';

export function formatearFechaHora(valor) {
  return `${formatearFecha(valor)} ${formatearHora(valor)}`;
}

export function formatearFecha(valor) {
  return new Date(valor).toLocaleDateString('es-PE', {
    timeZone: ZONA_HORARIA, day: '2-digit', month: '2-digit', year: 'numeric',
  });
}

export function formatearHora(valor) {
  return new Date(valor).toLocaleTimeString('es-PE', {
    timeZone: ZONA_HORARIA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
}
