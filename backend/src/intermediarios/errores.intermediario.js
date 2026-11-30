// Middleware centralizado de manejo de errores
const manejadorErrores = (err, req, res, next) => {
  const estadoHttp = err.estadoHttp || err.status;
  if (!estadoHttp && !['ER_DUP_ENTRY', 'ER_ROW_IS_REFERENCED_2'].includes(err.code)) {
    console.error('Error interno:', { nombre: err.name, codigo: err.code });
  }

  // Errores de MySQL
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({
      exito: false,
      mensaje:
        'Operación denegada: Ya existe un registro con estos datos únicos (código, documento o nombre de usuario).',
    });
  }

  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(400).json({
      exito: false,
      mensaje:
        'No se puede eliminar el registro porque tiene transacciones o registros relacionados en el sistema.',
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      exito: false,
      mensaje: 'El registro relacionado seleccionado no existe.',
    });
  }
  if (['ER_BAD_FIELD_ERROR', 'ER_NO_SUCH_TABLE'].includes(err.code)) {
    return res.status(503).json({
      exito: false,
      mensaje: 'La base de datos necesita la migración de instalación. Revise README.md.',
    });
  }
  if (['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(err.code)) {
    return res.status(409).json({
      exito: false,
      mensaje: 'Otra operación está actualizando estos datos. Vuelva a intentarlo.',
    });
  }
  // Error de validación personalizada
  if (estadoHttp) {
    if (err.codigo === 'ACCESO_BLOQUEADO') {
      res.setHeader('Retry-After', String(err.segundosEspera));
    }
    return res.status(estadoHttp).json({
      exito: false,
      mensaje: err.message,
      ...(err.campo ? { campo: err.campo } : {}),
      ...(['OPERACION_PENDIENTE', 'ACCESO_BLOQUEADO'].includes(err.codigo) ? { codigo: err.codigo } : {}),
      ...(err.codigo === 'ACCESO_BLOQUEADO' ? { segundos_para_reintentar: err.segundosEspera } : {}),
    });
  }

  return res.status(500).json({
    exito: false,
    mensaje: 'Ocurrió un error interno en el servidor. Por favor intente más tarde.',
  });
};

module.exports = manejadorErrores;
