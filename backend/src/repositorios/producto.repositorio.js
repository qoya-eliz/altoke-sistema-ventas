const bd = require('../configuracion/baseDatos.js');

class RepositorioProductos {
  async listar({
    busqueda = '',
    id_categoria = '',
    alerta_stock = '',
    estado = '',
    soloActivos = false,
  }) {
    let sql = `
      SELECT p.id_producto, p.id_categoria, p.cod_producto, p.codigo_barras, p.nombre,
             p.descripcion, p.precio_venta, p.stock, p.stock_minimo,
             p.estado, p.created_at, c.nombre AS categoria, c.estado AS categoria_estado
      FROM productos p
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE 1=1
    `;
    const parametros = [];

    // Regla de Cajero: jamás exponer inactivos
    if (soloActivos) {
      sql += ' AND p.estado = 1 AND c.estado = 1';
    } else if (estado !== '' && estado !== null && estado !== undefined) {
      sql += ' AND p.estado = ?';
      parametros.push(
        estado === 'true' || estado === true || estado === 1 || estado === '1' ? 1 : 0,
      );
    }

    if (id_categoria) {
      sql += ' AND p.id_categoria = ?';
      parametros.push(id_categoria);
    }

    if (alerta_stock === 'bajo') {
      sql += ' AND p.stock <= p.stock_minimo';
    }

    if (busqueda) {
      sql += ' AND (p.cod_producto LIKE ? OR p.codigo_barras LIKE ? OR p.nombre LIKE ?)';
      const termino = `%${busqueda}%`;
      parametros.push(termino, termino, termino);
    }

    sql += ' ORDER BY p.id_producto DESC';
    return await bd.consultar(sql, parametros);
  }

  async buscarActivos(termino) {
    const terminoLimpio = (termino || '').trim();
    const sql = `
      SELECT p.id_producto, p.id_categoria, p.cod_producto, p.codigo_barras, p.nombre,
             p.descripcion, p.precio_venta, p.stock, p.stock_minimo,
             p.estado, c.nombre AS categoria, c.estado AS categoria_estado
      FROM productos p
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE p.estado = 1 AND c.estado = 1
        AND (p.cod_producto LIKE ? OR p.codigo_barras LIKE ? OR p.nombre LIKE ?)
      ORDER BY p.nombre ASC
      LIMIT 15
    `;
    const patronBusqueda = `%${terminoLimpio}%`;
    return await bd.consultar(sql, [patronBusqueda, patronBusqueda, patronBusqueda]);
  }

  async buscarPorId(id_producto, conexion = null) {
    const sql =
      `
      SELECT p.id_producto, p.id_categoria, p.cod_producto, p.codigo_barras, p.nombre,
             p.descripcion, p.precio_venta, p.stock, p.stock_minimo,
             p.estado, p.created_at, c.nombre AS categoria, c.estado AS categoria_estado
      FROM productos p
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE p.id_producto = ?
    ` + (conexion ? ' FOR UPDATE' : '');
    if (conexion) {
      const [filas] = await conexion.query(sql, [id_producto]);
      return filas[0] || null;
    }
    const filas = await bd.consultar(sql, [id_producto]);
    return filas[0] || null;
  }

  async buscarPorCodigo(cod_producto) {
    const filas = await bd.consultar(
      `SELECT p.id_producto, p.id_categoria, p.cod_producto, p.codigo_barras, p.nombre,
              p.descripcion, p.precio_venta, p.stock, p.stock_minimo,
              p.estado, c.nombre AS categoria, c.estado AS categoria_estado
       FROM productos p
       INNER JOIN categorias c ON p.id_categoria = c.id_categoria
       WHERE p.cod_producto = ?`,
      [cod_producto.trim()],
    );
    return filas[0] || null;
  }

  // Código interno consecutivo ALT-NNNN: siguiente número libre (uso académico, sin concurrencia).
  async siguienteNumeroInterno() {
    const filas = await bd.consultar(
      "SELECT COALESCE(MAX(CAST(SUBSTRING(cod_producto, 5) AS UNSIGNED)), 0) + 1 AS n FROM productos WHERE cod_producto REGEXP '^ALT-[0-9]+$'",
    );
    return Number(filas[0].n);
  }

  async buscarPorCodigoBarras(codigo_barras) {
    const filas = await bd.consultar(
      `SELECT p.id_producto, p.id_categoria, p.cod_producto, p.codigo_barras, p.nombre,
              p.descripcion, p.precio_venta, p.stock, p.stock_minimo,
              p.estado, c.nombre AS categoria, c.estado AS categoria_estado
       FROM productos p
       INNER JOIN categorias c ON p.id_categoria = c.id_categoria
       WHERE p.codigo_barras = ?`,
      [codigo_barras],
    );
    return filas[0] || null;
  }

  async tieneVentas(id_producto) {
    const filas = await bd.consultar(
      'SELECT EXISTS (SELECT 1 FROM detalle_ventas WHERE id_producto = ?) AS vendido',
      [id_producto],
    );
    return Boolean(filas[0].vendido);
  }

  async buscarPorNombre(nombre, idExcluido = null) {
    const filas = await bd.consultar(
      'SELECT id_producto FROM productos WHERE LOWER(nombre) = LOWER(?) AND id_producto <> ?',
      [nombre, idExcluido || 0],
    );
    return filas[0] || null;
  }

  async crear({
    id_categoria,
    cod_producto,
    codigo_barras,
    nombre,
    descripcion,
    precio_venta,
    stock,
    stock_minimo,
    estado = true,
  }) {
    const resultado = await bd.ejecutar(
      `INSERT INTO productos (id_categoria, cod_producto, codigo_barras, nombre, descripcion, precio_venta, stock, stock_minimo, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id_categoria,
        cod_producto,
        codigo_barras,
        nombre.trim(),
        descripcion ? descripcion.trim() : null,
        precio_venta,
        stock,
        stock_minimo,
        estado ? 1 : 0,
      ],
    );
    return resultado.insertId;
  }

  async actualizar(id_producto, datos, conexion) {
    const campos = [
      'id_categoria = ?',
      'codigo_barras = ?',
      'nombre = ?',
      'descripcion = ?',
      'precio_venta = ?',
      'stock_minimo = ?',
      'estado = ?',
    ];
    const parametros = [
      datos.id_categoria,
      datos.codigo_barras,
      datos.nombre,
      datos.descripcion || null,
      datos.precio_venta,
      datos.stock_minimo,
      datos.estado ? 1 : 0,
    ];
    // Editar el precio no vuelve a guardar una copia obsoleta del stock.
    if (datos.actualizar_stock) {
      campos.push('stock = ?');
      parametros.push(datos.stock);
    }
    parametros.push(id_producto);
    let sql = `UPDATE productos SET ${campos.join(', ')} WHERE id_producto = ?`;
    if (datos.actualizar_stock) {
      sql += ' AND stock = ?';
      parametros.push(datos.stock_original);
    }
    const [resultado] = await conexion.execute(sql, parametros);
    return resultado.affectedRows > 0;
  }

  // Descuento o incremento atómico de stock dentro de una transacción

  async descontarStock(id_producto, cantidadADescontar, conexion) {
    const sql =
      'UPDATE productos SET stock = stock - ? WHERE id_producto = ? AND stock >= ?';
    const [resultado] = await conexion.query(sql, [
      cantidadADescontar,
      id_producto,
      cantidadADescontar,
    ]);
    return resultado.affectedRows > 0;
  }

  async obtenerMetricas() {
    const filas = await bd.consultar(`
      SELECT 
        COUNT(*) AS total_productos,
        SUM(CASE WHEN stock <= stock_minimo THEN 1 ELSE 0 END) AS stock_bajo,
        (SELECT COUNT(*) FROM categorias WHERE estado = 1) AS categorias_activas
      FROM productos;
    `);
    return filas[0];
  }
}

module.exports = new RepositorioProductos();
