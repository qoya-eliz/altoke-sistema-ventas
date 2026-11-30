import DialogoConfirmacion from '../../componentes/DialogoConfirmacion.jsx';
export default function ModalCategoriaBloqueada({
  estaAbierto,
  nombreCategoria,
  cantidadAsociada,
  alCerrar,
}) {
  return (
    <DialogoConfirmacion
      estaAbierto={estaAbierto}
      titulo="No se puede inactivar"
      alCancelar={alCerrar}
      alConfirmar={alCerrar}
      textoConfirmar="Entendido"
    >
      <p>
        {nombreCategoria} tiene {cantidadAsociada} productos activos. Reasígnalos o
        inactívalos antes de continuar.
      </p>
    </DialogoConfirmacion>
  );
}
