const bd = require('../configuracion/baseDatos.js');

// Acceso a la tabla de auditoría registros_eliminados.
// Las eliminaciones físicas las inserta el trigger AFTER DELETE de cada tabla;
// este repositorio registra las eliminaciones lógicas (desactivaciones).

class RepositorioRegistrosEliminados {
  async registrarDesactivacion({ tabla_origen, id_origen, descripcion, datos_registro, id_usuario }, conexion) {
    const sql = `
      INSERT INTO registros_eliminados
        (tabla_origen, id_origen, descripcion, tipo_eliminacion, datos_registro, id_usuario)
      VALUES (?, ?, ?, 'LOGICA', ?, ?)
    `;
    const [resultado] = await conexion.execute(sql, [
      tabla_origen,
      id_origen,
      String(descripcion).slice(0, 200),
      JSON.stringify(datos_registro || {}),
      id_usuario || null,
    ]);
    return resultado.insertId;
  }

  // Ejecuta una operación completa o la revierte.
  async enTransaccion(operacion) {
    const conexion = await bd.obtenerConexion();
    try {
      await conexion.beginTransaction();
      const resultado = await operacion(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  // Los borrados en cascada no activan triggers: se auditan aquí.
  async registrarProductosDeCategoria(id_categoria, id_usuario, conexion) {
    await conexion.execute(
      `INSERT INTO registros_eliminados
         (tabla_origen, id_origen, descripcion, tipo_eliminacion, datos_registro, id_usuario)
       SELECT 'productos', id_producto, LEFT(CONCAT(cod_producto, ' - ', nombre), 200), 'FISICA',
              JSON_OBJECT('cod_producto', cod_producto, 'codigo_barras', codigo_barras, 'nombre', nombre,
                          'id_categoria', id_categoria, 'precio_venta', precio_venta, 'stock', stock),
              ?
       FROM productos WHERE id_categoria = ?`,
      [id_usuario || null, id_categoria],
    );
  }

  // Ejecuta una operación en una sola conexión con @id_usuario_sesion asignado,
  // para que el trigger de eliminación física sepa qué usuario eliminó el registro.
  // La variable se limpia siempre, porque la conexión vuelve al pool y se reutiliza.
  async ejecutarConUsuarioSesion(id_usuario, operacion) {
    const conexion = await bd.obtenerConexion();
    try {
      await conexion.beginTransaction();
      await conexion.query('SET @id_usuario_sesion = ?', [id_usuario || null]);
      const resultado = await operacion(conexion);
      await conexion.commit();
      return resultado;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      try {
        await conexion.query('SET @id_usuario_sesion = NULL');
      } finally {
        conexion.release();
      }
    }
  }
}

module.exports = new RepositorioRegistrosEliminados();
