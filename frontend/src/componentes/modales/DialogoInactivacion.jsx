import DialogoConfirmacion from '../DialogoConfirmacion.jsx';
export default function ModalConfirmarInactivacion({
  estaAbierto,
  nombreElemento,
  alConfirmar,
  alCancelar,
  mensaje,
  titulo,
  textoConfirmar,
  entidad = 'registro',
}) {
  const cambioRol = textoConfirmar === 'Cambiar rol';
  const preguntas = {
    cliente: `¿Inactivar a ${nombreElemento || 'este cliente'}?`,
    producto: `¿Inactivar ${nombreElemento || 'este producto'}?`,
    categoría: `¿Inactivar la categoría ${nombreElemento || 'seleccionada'}?`,
    usuario: `¿Inactivar al usuario ${nombreElemento || 'seleccionado'}?`,
  };
  const consecuencias = {
    cliente: 'No estará disponible para nuevas ventas.',
    producto: 'No podrá agregarse a nuevas ventas.',
    categoría: 'Debe estar libre de productos activos.',
    usuario: 'No podrá acceder al sistema.',
  };

  return (
    <DialogoConfirmacion
      estaAbierto={estaAbierto}
      titulo={cambioRol ? 'Cambiar rol' : titulo || `Inactivar ${entidad}`}
      variante={cambioRol ? 'default' : 'warning'}
      icono="bi-person-fill-gear"
      alCancelar={alCancelar}
      alConfirmar={alConfirmar}
      textoConfirmar={cambioRol ? 'Cambiar rol' : 'Sí, inactivar'}
    >
      <p className="altoke-confirmacion-pregunta">
        {cambioRol
          ? `¿Cambiar el rol de ${nombreElemento || 'este usuario'}?`
          : preguntas[entidad] || `¿Inactivar ${nombreElemento || 'este registro'}?`}
      </p>
      <p className="altoke-confirmacion-descripcion">
        {cambioRol
          ? mensaje
          : consecuencias[entidad] ||
            mensaje ||
            'Dejará de estar disponible para nuevas operaciones.'}
      </p>
    </DialogoConfirmacion>
  );
}
