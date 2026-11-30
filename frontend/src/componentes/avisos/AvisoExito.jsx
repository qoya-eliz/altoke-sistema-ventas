import { useEffect } from 'react';
export default function ModalExito({
  estaAbierto,
  titulo = 'Operación completada',
  mensaje,
  nombreElemento,
  alCerrar,
}) {
  useEffect(() => {
    if (!estaAbierto) {
      return;
    }
    const temporizador = setTimeout(alCerrar, 5000);
    return () => clearTimeout(temporizador);
  }, [estaAbierto, alCerrar]);
  if (!estaAbierto) {
    return null;
  }
  return (
    <div className="aviso-exito shadow" role="status">
      <i className="bi bi-check-circle-fill text-success" aria-hidden="true" />
      <div>
        <strong>{titulo}</strong>
        <div>
          {nombreElemento} {mensaje}
        </div>
      </div>
      <button
        type="button"
        className="btn-close"
        aria-label="Cerrar aviso"
        onClick={alCerrar}
      />
    </div>
  );
}
