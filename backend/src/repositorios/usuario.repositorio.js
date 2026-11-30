const bd = require('../configuracion/baseDatos.js');

class RepositorioUsuarios {
  async buscarPorUsuario(nom_usuario) {
    const filas = await bd.consultar(
      `SELECT u.*, r.nombre AS rol, td.abreviatura AS tipo_documento
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       INNER JOIN tipos_documento td ON u.id_tipo_documento = td.id_tipo_documento
       WHERE u.nom_usuario = ?`,
      [nom_usuario],
    );
    return filas[0] || null;
  }

  async buscarPorId(id_usuario) {
    const filas = await bd.consultar(
      `SELECT u.id_usuario, u.id_rol, u.id_tipo_documento, u.numero_documento,
              u.nombres, u.apellidos, u.nom_usuario, u.estado, u.created_at,
              r.nombre AS rol, td.abreviatura AS tipo_documento
       FROM usuarios u
       INNER JOIN roles r ON u.id_rol = r.id_rol
       INNER JOIN tipos_documento td ON u.id_tipo_documento = td.id_tipo_documento
       WHERE u.id_usuario = ?`,
      [id_usuario],
    );
    return filas[0] || null;
  }

  async buscarPorDocumento(numero_documento) {
    const filas = await bd.consultar(
      'SELECT id_usuario FROM usuarios WHERE numero_documento = ?',
      [numero_documento],
    );
    return filas[0] || null;
  }

  async existeUsuario(nom_usuario, excludeId = null) {
    let sql = 'SELECT id_usuario FROM usuarios WHERE nom_usuario = ?';
    const parametros = [nom_usuario];
    if (excludeId) {
      sql += ' AND id_usuario != ?';
      parametros.push(excludeId);
    }
    const filas = await bd.consultar(sql, parametros);
    return filas.length > 0;
  }

  async listar({ busqueda = '', id_rol = '', estado = '' }) {
    let sql = `
      SELECT u.id_usuario, u.id_rol, u.id_tipo_documento, u.numero_documento,
             u.nombres, u.apellidos, u.nom_usuario, u.estado, u.created_at,
             r.nombre AS rol, td.abreviatura AS tipo_documento
      FROM usuarios u
      INNER JOIN roles r ON u.id_rol = r.id_rol
      INNER JOIN tipos_documento td ON u.id_tipo_documento = td.id_tipo_documento
      WHERE 1=1
    `;
    const parametros = [];

    if (busqueda) {
      sql += ` AND (u.numero_documento LIKE ? OR u.nombres LIKE ? OR u.apellidos LIKE ? OR u.nom_usuario LIKE ?)`;
      const termino = `%${busqueda}%`;
      parametros.push(termino, termino, termino, termino);
    }

    if (id_rol) {
      sql += ` AND u.id_rol = ?`;
      parametros.push(id_rol);
    }

    if (estado !== '' && estado !== null && estado !== undefined) {
      sql += ` AND u.estado = ?`;
      parametros.push(
        estado === 'true' || estado === true || estado === 1 || estado === '1' ? 1 : 0,
      );
    }

    sql += ' ORDER BY u.id_usuario DESC';
    return await bd.consultar(sql, parametros);
  }

  async crear({
    id_rol,
    id_tipo_documento,
    numero_documento,
    nombres,
    apellidos,
    nom_usuario,
    password_hash,
    estado = true,
  }) {
    const resultado = await bd.ejecutar(
      `INSERT INTO usuarios (id_rol, id_tipo_documento, numero_documento, nombres, apellidos, nom_usuario, password_hash, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_rol,
        id_tipo_documento,
        numero_documento,
        nombres,
        apellidos,
        nom_usuario,
        password_hash,
        estado ? 1 : 0,
      ],
    );
    return resultado.insertId;
  }

  async actualizar(id_usuario, { nombres, apellidos, id_rol, password_hash, estado }, validarCambio, auditar) {
    const conexion = await bd.obtenerConexion();
    try {
      await conexion.beginTransaction();
      // Serializa modificaciones de permisos para proteger al último administrador.
      await conexion.query("SELECT id_rol FROM roles WHERE nombre='Administrador' FOR UPDATE");
      const [filasActuales] = await conexion.query(
        'SELECT u.*, r.nombre AS rol FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE u.id_usuario=? FOR UPDATE',
        [id_usuario],
      );
      const [administradores] = await conexion.query(
        "SELECT u.id_usuario FROM usuarios u JOIN roles r ON r.id_rol=u.id_rol WHERE r.nombre='Administrador' AND u.estado=TRUE FOR UPDATE",
      );
      validarCambio(filasActuales[0], administradores.length);
      const campos = ['nombres = ?', 'apellidos = ?', 'id_rol = ?', 'estado = ?'];
      const parametros = [nombres, apellidos, id_rol, estado ? 1 : 0];
      if (password_hash) {
        campos.push('password_hash = ?');
        parametros.push(password_hash);
      }
      parametros.push(id_usuario);
      await conexion.execute(`UPDATE usuarios SET ${campos.join(', ')} WHERE id_usuario = ?`, parametros);
      if (auditar) await auditar(conexion);
      await conexion.commit();
      return true;
    } catch (error) {
      await conexion.rollback();
      throw error;
    } finally {
      conexion.release();
    }
  }

  async obtenerMetricas() {
    const filas = await bd.consultar(`
      SELECT 
        COUNT(*) AS total_usuarios,
        SUM(CASE WHEN estado = 1 THEN 1 ELSE 0 END) AS personal_activo,
        COUNT(DISTINCT id_rol) AS roles_configurados,
        SUM(CASE WHEN estado=1 AND id_rol=(SELECT id_rol FROM roles WHERE nombre='Administrador') THEN 1 ELSE 0 END) AS administradores_activos
      FROM usuarios;
    `);
    return filas[0];
  }
}

module.exports = new RepositorioUsuarios();
