// Formatos de cifras de todo el sistema (backend y frontend).
export function formatearImporte(valor) {
  return Number(valor || 0).toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatearSoles(valor) {
  return `S/ ${formatearImporte(valor)}`;
}

// Tiempo en minutos y segundos: "1 min 40 s".
export function formatearDuracion(segundos) {
  const total = Math.round(Number(segundos || 0));
  const minutos = Math.floor(total / 60);
  return minutos ? `${minutos} min ${total % 60} s` : `${total} s`;
}

export function formatearPorcentaje(valor) {
  return `${Number(valor || 0).toFixed(1)} %`;
}

// Variación con su signo: "+2.4 %" o "-6.0 %".
export function formatearCambio(valor) {
  const redondeado = Math.round(Number(valor) * 10) / 10;
  return `${redondeado > 0 ? '+' : ''}${formatearPorcentaje(redondeado || 0)}`;
}
