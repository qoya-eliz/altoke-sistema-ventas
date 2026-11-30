const bd = require('../configuracion/baseDatos.js');
const { escaparLike } = require('../utilidades/validaciones.js');
const repositorioRegistrosEliminados = require('./registroEliminado.repositorio.js');
const { DOCUMENTO_GENERICO } = require('../utilidades/comunes/catalogo-validaciones.js');

class RepositorioClientes {
  async listar({
    busqueda = '',
    id_tipo_documento = '',
    estado = '',
    soloActivos = false,
  }) {
    let sql = `
      SELECT c.id_cliente, c.id_tipo_documento, c.numero_documento,
             c.nombre_razon_social, c.estado, c.created_at,
             td.abreviatura AS tipo_documento, td.descripcion AS tipo_documento_desc
      FROM clientes c
      INNER JOIN tipos_documento td ON c.id_tipo_documento = td.id_tipo_documento
      WHERE 1=1
    `;
    const parametros = [];

    // Regla de seguridad estricta para Cajeros: solo ver activos
    if (soloActivos) {
      sql += ' AND c.estado = 1';
    } else if (estado !== '' && estado !== null && estado !== undefined) {
      sql += ' AND c.estado = ?';
      parametros.push(
        estado === 'true' || estado === true || estado === 1 || estado === '1' ? 1 : 0,
      );
    }

    if (id_tipo_documento) {
      sql += ' AND c.id_tipo_documento = ?';
      parametros.push(id_tipo_documento);
    }

    if (busqueda) {
      // El ESCAPE hace que % y _ se busquen como texto
      sql += ` AND (c.numero_documento LIKE ? ESCAPE '\\\\' OR c.nombre_razon_social LIKE ? ESCAPE '\\\\')`;
      const termino = `%${escaparLike(busqueda)}%`;
      parametros.push(termino, termino);
    }

    sql += ' ORDER BY c.id_cliente DESC';
    return await bd.consultar(sql, parametros);
  }

  async buscarPorId(id_cliente, conexion = null) {
    const consultar = conexion
      ? async (sql, parametros) => {
          const [filas] = await conexion.query(sql, parametros);
          return filas;
        }
      : bd.consultar.bind(bd);
    const filas = await consultar(
      `SELECT c.id_cliente, c.id_tipo_documento, c.numero_documento,
              c.nombre_razon_social, c.estado, c.created_at,
              td.abreviatura AS tipo_documento, td.descripcion AS tipo_documento_desc
       FROM clientes c
       INNER JOIN tipos_documento td ON c.id_tipo_documento = td.id_tipo_documento
       WHERE c.id_cliente = ?` + (conexion ? ' FOR UPDATE' : ''),
      [id_cliente],
    );
    return filas[0] || null;
  }

  async buscarPorDocumento(numero_documento, id_tipo_documento = null) {
    let sql = `
      SELECT c.id_cliente, c.id_tipo_documento, c.numero_documento,
             c.nombre_razon_social, c.estado, c.created_at,
             td.abreviatura AS tipo_documento, td.descripcion AS tipo_documento_desc
      FROM clientes c
      INNER JOIN tipos_documento td ON c.id_tipo_documento = td.id_tipo_documento
      WHERE c.numero_documento = ?
    `;
    const parametros = [numero_documento];
    if (id_tipo_documento) {
      sql += ' AND c.id_tipo_documento = ?';
      parametros.push(id_tipo_documento);
    }
    const filas = await bd.consultar(sql, parametros);
    return filas[0] || null;
  }

  async crear({
    id_tipo_documento,
    numero_documento,
    nombre_razon_social,
    estado = true,
  }) {
    const resultado = await bd.ejecutar(
      `INSERT INTO clientes (id_tipo_documento, numero_documento, nombre_razon_social, estado)
       VALUES (?, ?, ?, ?)`,
      [id_tipo_documento, numero_documento, nombre_razon_social, estado ? 1 : 0],
    );
    return resultado.insertId;
  }

  async actualizar(id_cliente, { nombre_razon_social, estado }, conexion) {
    // Tipo y número de documento quedan bloqueados según requerimiento
    const sql = `UPDATE clientes SET nombre_razon_social = ?, estado = ? WHERE id_cliente = ?`;
    await conexion.execute(sql, [nombre_razon_social, estado ? 1 : 0, id_cliente]);
    return true;
  }

  // Cuenta las ventas del cliente; la llave foránea de ventas impide borrarlo si tiene alguna.
  async contarVentas(id_cliente) {
    const filas = await bd.consultar(
      'SELECT COUNT(*) AS cantidad FROM ventas WHERE id_cliente = ?',
      [id_cliente],
    );
    return Number(filas[0]?.cantidad || 0);
  }

  // Eliminación física. El trigger trg_clientes_eliminacion_fisica copia el
  // registro a registros_eliminados con el usuario de la sesión.
  async eliminarFisicamente(id_cliente, id_usuario) {
    return repositorioRegistrosEliminados.ejecutarConUsuarioSesion(id_usuario, async (conexion) => {
      const [resultado] = await conexion.execute(
        'DELETE FROM clientes WHERE id_cliente = ?',
        [id_cliente],
      );
      return resultado.affectedRows > 0;
    });
  }

  async obtenerMetricas() {
    const filas = await bd.consultar(`
      SELECT 
        COUNT(*) AS total_clientes,
        SUM(CASE WHEN estado = 1 THEN 1 ELSE 0 END) AS clientes_activos,
        SUM(CASE WHEN numero_documento = ? THEN 1 ELSE 0 END) AS clientes_genericos
      FROM clientes;
    `, [DOCUMENTO_GENERICO]);
    return filas[0];
  }
}

module.exports = new RepositorioClientes();
