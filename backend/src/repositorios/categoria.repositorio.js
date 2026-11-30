const bd = require('../configuracion/baseDatos.js');
const repositorioRegistrosEliminados = require('./registroEliminado.repositorio.js');

class RepositorioCategorias {
  async listar({ busqueda = '', estado = '', soloActivos = false }) {
    let sql = `
      SELECT c.id_categoria, c.nombre, c.descripcion, c.estado,
             COUNT(p.id_producto) AS productos_asociados
      FROM categorias c
      LEFT JOIN productos p ON c.id_categoria = p.id_categoria
      WHERE 1=1
    `;
    const parametros = [];

    if (soloActivos) {
      sql += ' AND c.estado = 1';
    } else if (estado !== '' && estado !== null && estado !== undefined) {
      sql += ' AND c.estado = ?';
      parametros.push(
        estado === 'true' || estado === true || estado === 1 || estado === '1' ? 1 : 0,
      );
    }

    if (busqueda) {
      sql += ' AND (c.nombre LIKE ? OR c.descripcion LIKE ?)';
      const termino = `%${busqueda}%`;
      parametros.push(termino, termino);
    }

    sql += ' GROUP BY c.id_categoria ORDER BY c.id_categoria ASC';
    return await bd.consultar(sql, parametros);
  }

  async buscarPorId(id_categoria) {
    const filas = await bd.consultar(
      'SELECT id_categoria, nombre, descripcion, estado FROM categorias WHERE id_categoria = ?',
      [id_categoria],
    );
    return filas[0] || null;
  }

  async buscarPorNombre(nombre, idExcluido = null) {
    let sql = 'SELECT id_categoria FROM categorias WHERE LOWER(nombre) = LOWER(?)';
    const parametros = [nombre.trim()];
    if (idExcluido) {
      sql += ' AND id_categoria != ?';
      parametros.push(idExcluido);
    }
    const filas = await bd.consultar(sql, parametros);
    return filas[0] || null;
  }

  async crear({ nombre, descripcion, estado = true }) {
    const resultado = await bd.ejecutar(
      'INSERT INTO categorias (nombre, descripcion, estado) VALUES (?, ?, ?)',
      [nombre.trim(), descripcion ? descripcion.trim() : null, estado ? 1 : 0],
    );
    return resultado.insertId;
  }

  async actualizar(id_categoria, { nombre, descripcion, estado }, conexion) {
    const sql =
      'UPDATE categorias SET nombre = ?, descripcion = ?, estado = ? WHERE id_categoria = ?';
    await conexion.execute(sql, [
      nombre.trim(),
      descripcion ? descripcion.trim() : null,
      estado ? 1 : 0,
      id_categoria,
    ]);
    return true;
  }

  async contarProductosActivos(id_categoria) {
    const filas = await bd.consultar(
      'SELECT COUNT(*) AS cantidad FROM productos WHERE id_categoria = ? AND estado = 1',
      [id_categoria],
    );
    return filas[0]?.cantidad || 0;
  }

  // Eliminación física en cascada, en una sola transacción:
  // se auditan sus productos, se borra la categoría (el trigger la audita)
  // y la llave foránea borra los productos. Si alguno tiene ventas, MySQL
  // rechaza el borrado y no se guarda nada.
  async eliminarFisicamente(id_categoria, id_usuario) {
    return repositorioRegistrosEliminados.ejecutarConUsuarioSesion(id_usuario, async (conexion) => {
      const [productos] = await conexion.execute(
        'SELECT id_producto FROM productos WHERE id_categoria = ? FOR UPDATE',
        [id_categoria],
      );
      await repositorioRegistrosEliminados.registrarProductosDeCategoria(id_categoria, id_usuario, conexion);
      const [resultado] = await conexion.execute(
        'DELETE FROM categorias WHERE id_categoria = ?',
        [id_categoria],
      );
      return { eliminada: resultado.affectedRows > 0, productos: productos.length };
    });
  }

  async obtenerMetricas() {
    const filas = await bd.consultar(`
      SELECT 
        COUNT(*) AS total_familias,
        SUM(CASE WHEN estado = 1 THEN 1 ELSE 0 END) AS categorias_activas
      FROM categorias;
    `);

    // Categoría más vendida
    const filasCategoriaTop = await bd.consultar(`
      SELECT c.nombre AS categoria_mas_vendida, SUM(dv.cantidad) as total_vendido
      FROM detalle_ventas dv
      INNER JOIN productos p ON dv.id_producto = p.id_producto
      INNER JOIN ventas v ON dv.id_venta = v.id_venta AND v.estado = 'COMPLETADA'
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      GROUP BY c.id_categoria
      ORDER BY total_vendido DESC
      LIMIT 1;
    `);

    return {
      total_familias: filas[0]?.total_familias || 0,
      categorias_activas: filas[0]?.categorias_activas || 0,
      categoria_mas_vendida: filasCategoriaTop[0]?.categoria_mas_vendida || 'Sin ventas',
    };
  }
}

module.exports = new RepositorioCategorias();
