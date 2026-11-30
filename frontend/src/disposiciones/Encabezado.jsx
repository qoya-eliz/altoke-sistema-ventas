import { useState, useEffect } from 'react';
import { ZONA_HORARIA } from '../utilidades/comunes/fechas.js';

const formatoReloj = new Intl.DateTimeFormat('es-PE', {
  timeZone: ZONA_HORARIA,
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export default function Encabezado({ titulo }) {
  const [horaActual, fijarHoraActual] = useState(() => new Date());

  useEffect(() => {
    const temporizador = setInterval(() => {
      fijarHoraActual(new Date());
    }, 1000);
    return () => clearInterval(temporizador);
  }, []);

  return (
    <header className="cabecera-superior">
      <div className="cabecera-izquierda">
        <h3>{titulo}</h3>
        <span>Minimarket ALTOKE S.A.C.</span>
      </div>
      <div className="cabecera-derecha">
        <div className="reloj-vivo">
          <i className="bi bi-calendar3"></i>
          <span>{formatoReloj.format(horaActual).replace(',', '')}</span>
        </div>
        <div className="etiqueta-caja">
          <i className="bi bi-display"></i>
          <span>CAJA 01</span>
        </div>
      </div>
    </header>
  );
}
