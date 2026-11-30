import { useEffect, useId, useRef } from 'react';

export default function DialogoConfirmacion({
  estaAbierto,
  titulo,
  children,
  alCancelar,
  alConfirmar,
  textoCancelar = 'Cancelar',
  textoConfirmar = 'Continuar',
  ocupado = false,
  variante = 'default',
  icono = 'bi-question-circle',
}) {
  const idTitulo = useId();
  const cancelar = useRef(null);

  useEffect(() => {
    if (estaAbierto) cancelar.current?.focus();
  }, [estaAbierto]);

  if (!estaAbierto) return null;

  const plain = variante === 'plain';
  const advertencia = variante === 'warning';

  return (
    <div
      className={`modal show d-block dialogo-confirmacion altoke-confirmacion ${plain ? 'altoke-confirmacion-simple' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={idTitulo}
      tabIndex={-1}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header altoke-confirmacion-cabecera">
            <h5 id={idTitulo} className="modal-title">
              {!plain && (
                <i
                  className={`bi ${advertencia ? 'bi-exclamation-triangle-fill' : icono}`}
                  aria-hidden="true"
                />
              )}
              {titulo}
            </h5>
            <button
              type="button"
              className="btn-close altoke-ventana-cerrar"
              aria-label="Cerrar ventana"
              disabled={ocupado}
              onClick={alCancelar}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>
          <div className="modal-body">{children}</div>
          <div className="modal-footer">
            <button
              ref={cancelar}
              data-foco-inicial
              type="button"
              className="btn altoke-ventana-secundario btn-cancel"
              disabled={ocupado}
              onClick={alCancelar}
            >
              {textoCancelar}
            </button>
            <button
              type="button"
              className={`btn ${advertencia ? 'altoke-ventana-peligro' : 'altoke-ventana-primario'}`}
              disabled={ocupado}
              onClick={alConfirmar}
            >
              {ocupado ? 'Procesando…' : textoConfirmar}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
