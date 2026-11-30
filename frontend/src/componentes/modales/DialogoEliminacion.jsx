import DialogoConfirmacion from '../DialogoConfirmacion.jsx';

// Ventanas de la eliminación física:
// - Confirmación: advierte que la acción es definitiva.
// - Bloqueo: explica por qué no se pudo eliminar (por ejemplo, tiene ventas o productos).
export default function DialogoEliminacion({
  entidad,
  registroSeleccionado,
  mensajeBloqueo,
  procesando,
  alAceptar,
  alDescartar,
  alCerrarBloqueo,
}) {
  return (
    <>
      <DialogoConfirmacion
        estaAbierto={!!registroSeleccionado}
        titulo={`Eliminar ${entidad}`}
        variante="warning"
        ocupado={procesando}
        alCancelar={alDescartar}
        alConfirmar={alAceptar}
        textoConfirmar="Sí, eliminar"
      >
        <p className="altoke-confirmacion-pregunta">
          ¿Eliminar definitivamente {registroSeleccionado?.nombre}?
        </p>
        {entidad === 'categoría' ? (
          <p className="altoke-confirmacion-descripcion">
            <strong>También se eliminarán sus productos ({registroSeleccionado?.productos || 0}).</strong>{' '}
            Esta acción no se puede deshacer. Si algún producto tiene ventas registradas, no se
            eliminará nada. Quedará registrada en la auditoría.
          </p>
        ) : (
          <p className="altoke-confirmacion-descripcion">
            Esta acción no se puede deshacer. Solo se permite cuando el registro no está
            relacionado con otros datos del sistema y quedará registrada en la auditoría.
          </p>
        )}
      </DialogoConfirmacion>

      <DialogoConfirmacion
        estaAbierto={!!mensajeBloqueo}
        titulo="No se puede eliminar"
        icono="bi-shield-lock"
        alCancelar={alCerrarBloqueo}
        alConfirmar={alCerrarBloqueo}
        textoCancelar="Cerrar"
        textoConfirmar="Entendido"
      >
        <p className="altoke-confirmacion-descripcion">{mensajeBloqueo}</p>
      </DialogoConfirmacion>
    </>
  );
}
