// Horario de atención del local (hora de Lima). Se puede cambiar.
const HORA_APERTURA = 8;
const HORA_CIERRE = 22;

module.exports = {
  HORA_APERTURA,
  HORA_CIERRE,
  HORAS_ATENCION_DIA: HORA_CIERRE - HORA_APERTURA,
};
