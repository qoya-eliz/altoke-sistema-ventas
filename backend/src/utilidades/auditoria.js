const repositorioRegistrosEliminados = require('../repositorios/registroEliminado.repositorio.js');
const { fallo } = require('./validaciones.js');

// Registra una desactivación en la auditoría, dentro de la misma transacción.
// Si falla, la transacción se revierte y se informa el error.
async function registrarDesactivacion({ tabla_origen, id_origen, descripcion, datos_registro, usuario }, conexion) {
  try {
    await repositorioRegistrosEliminados.registrarDesactivacion({
      tabla_origen,
      id_origen,
      descripcion,
      datos_registro,
      id_usuario: usuario?.id_usuario,
    }, conexion);
  } catch (error) {
    console.error('Error interno de auditoría:', { tabla_origen, id_origen, codigo: error.code });
    throw fallo('No se pudo registrar la auditoría; la operación se canceló y no se guardó ningún cambio.', 500);
  }
}

module.exports = { registrarDesactivacion };
