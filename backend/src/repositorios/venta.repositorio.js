const bd = require('../configuracion/baseDatos.js');
const { escaparLike } = require('../utilidades/validaciones.js');

class RepositorioVentas {
  // Obtener siguiente número correlativo de serie con bloqueo exclusivo FOR UPDATE

  async siguienteCorrelativo(serie, conexion) {
    const sql = `
      SELECT MAX(CAST(numero_comprobante AS UNSIGNED)) AS numero_mayor
      FROM ventas
      WHERE serie_comprobante = ?
      FOR UPDATE
    `;
    const [filas] = await conexion.query(sql, [serie]);
    const maximoActual = Number(filas[0]?.numero_mayor || 0);
    if (!Number.isSafeInteger(maximoActual) || maximoActual >= 99999999) {
      throw Object.assign(new Error('La serie alcanzó el límite de ocho dígitos.'), {
        estadoHttp: 409,
      });
    }
    const siguienteNumero = maximoActual + 1;
    return String(siguienteNumero).padStart(8, '0');
  }

  // Registrar cabecera de venta en transacción

  async crearVenta(datosVenta, conexion) {
    const sql = `
      INSERT INTO ventas (
        id_usuario, id_cliente, id_metodo_pago, id_tipo_comprobante,
        serie_comprobante, numero_comprobante, subtotal, monto_igv, total,
        monto_recibido, vuelto, tiempo_atencion_seg, estado,
        fecha_hora_inicio, fecha_hora_fin, clave_operacion, hash_operacion, snapshot_comprobante
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETADA', ?, ?, ?, ?, ?)
    `;
    const parametros = [
      datosVenta.id_usuario,
      datosVenta.id_cliente,
      datosVenta.id_metodo_pago,
      datosVenta.id_tipo_comprobante,
      datosVenta.serie_comprobante,
      datosVenta.numero_comprobante,
      datosVenta.subtotal,
      datosVenta.monto_igv,
      datosVenta.total,
      datosVenta.monto_recibido,
      datosVenta.vuelto,
      datosVenta.tiempo_atencion_seg || 0,
      datosVenta.fecha_hora_inicio || new Date(),
      datosVenta.fecha_hora_fin || new Date(),
      datosVenta.clave_operacion,
      datosVenta.hash_operacion,
      JSON.stringify(datosVenta.snapshot_comprobante),
    ];
    const [resultado] = await conexion.query(sql, parametros);
    return resultado.insertId;
  }

  // Registrar detalle de venta en transacción

  async crearDetalle(datosDetalle, conexion) {
    const sql = `
      INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal)
      VALUES (?, ?, ?, ?, ?)
    `;
    const parametros = [
      datosDetalle.id_venta,
      datosDetalle.id_producto,
      datosDetalle.cantidad,
      datosDetalle.precio_unitario,
      datosDetalle.subtotal,
    ];
    const [resultado] = await conexion.query(sql, parametros);
    return resultado.insertId;
  }

  // Obtener venta por ID con todos sus detalles para modal o comprobante

  async buscarPorId(id_venta, conexion = null) {
    const consultar = conexion
      ? async (sql, parametros) => {
          const [filas] = await conexion.query(sql, parametros);
          return filas;
        }
      : bd.consultar.bind(bd);
    const sqlCabecera = `
      SELECT v.*,
             u.nom_usuario, CONCAT(u.nombres, ' ', u.apellidos) AS cajero_nombre,
             c.numero_documento AS cliente_documento, c.nombre_razon_social AS cliente_nombre,
             td.abreviatura AS cliente_tipo_documento,
             mp.nombre AS metodo_pago,
             tc.nombre AS tipo_comprobante
      FROM ventas v
      INNER JOIN usuarios u ON v.id_usuario = u.id_usuario
      INNER JOIN clientes c ON v.id_cliente = c.id_cliente
      INNER JOIN tipos_documento td ON c.id_tipo_documento = td.id_tipo_documento
      INNER JOIN metodos_pago mp ON v.id_metodo_pago = mp.id_metodo_pago
      INNER JOIN tipos_comprobante tc ON v.id_tipo_comprobante = tc.id_tipo_comprobante
      WHERE v.id_venta = ?
    `;
    const filasCabecera = await consultar(sqlCabecera, [id_venta]);
    if (filasCabecera.length === 0) {
      return null;
    }

    const venta = filasCabecera[0];

    const sqlDetalle = `
      SELECT dv.id_detalle, dv.id_producto, dv.cantidad, dv.precio_unitario, dv.subtotal,
             p.cod_producto, p.nombre AS producto_nombre, c.nombre AS categoria_nombre
      FROM detalle_ventas dv
      INNER JOIN productos p ON dv.id_producto = p.id_producto
      INNER JOIN categorias c ON p.id_categoria = c.id_categoria
      WHERE dv.id_venta = ?
      ORDER BY dv.id_detalle ASC
    `;
    const articulos = await consultar(sqlDetalle, [id_venta]);
    venta.articulos = articulos;
    if (venta.snapshot_comprobante) {
      const copiaDatos =
        typeof venta.snapshot_comprobante === 'string'
          ? JSON.parse(venta.snapshot_comprobante)
          : venta.snapshot_comprobante;
      for (const clave of [
        'cliente_nombre',
        'cliente_documento',
        'cliente_tipo_documento',
        'cajero_nombre',
        'nom_usuario',
        'negocio',
      ]) {
        if (copiaDatos[clave] !== undefined) {
          venta[clave] = copiaDatos[clave];
        }
      }
      if (Array.isArray(copiaDatos.articulos)) {
        venta.articulos = copiaDatos.articulos;
      }
    }
    venta.articulos = venta.articulos.map((articulo) => ({ ...articulo, producto_nombre: articulo.producto_nombre || articulo.nombre || 'Producto' }));
    delete venta.hash_operacion;
    delete venta.clave_operacion;
    delete venta.snapshot_comprobante;
    return venta;
  }

  // Listar ventas con filtros combinados

  async listar({
    desde = '',
    hasta = '',
    id_tipo_comprobante = '',
    id_metodo_pago = '',
    busqueda = '',
  }) {
    let sql = `
      SELECT v.id_venta, v.serie_comprobante, v.numero_comprobante,
             v.subtotal, v.monto_igv, v.total, v.monto_recibido, v.vuelto,
             v.tiempo_atencion_seg, v.estado, v.fecha_hora_fin,
             u.nom_usuario, CONCAT(u.nombres, ' ', u.apellidos) AS cajero_nombre,
             c.numero_documento AS cliente_documento, c.nombre_razon_social AS cliente_nombre,
             mp.nombre AS metodo_pago,
             tc.nombre AS tipo_comprobante
      FROM ventas v
      INNER JOIN usuarios u ON v.id_usuario = u.id_usuario
      INNER JOIN clientes c ON v.id_cliente = c.id_cliente
      INNER JOIN metodos_pago mp ON v.id_metodo_pago = mp.id_metodo_pago
      INNER JOIN tipos_comprobante tc ON v.id_tipo_comprobante = tc.id_tipo_comprobante
    `;

    sql += ' WHERE 1=1';
    const parametros = [];

    if (desde) {
      sql += ' AND DATE(v.fecha_hora_fin) >= ?';
      parametros.push(desde);
    }

    if (hasta) {
      sql += ' AND DATE(v.fecha_hora_fin) <= ?';
      parametros.push(hasta);
    }

    if (id_tipo_comprobante) {
      sql += ' AND v.id_tipo_comprobante = ?';
      parametros.push(id_tipo_comprobante);
    }

    if (id_metodo_pago) {
      sql += ' AND v.id_metodo_pago = ?';
      parametros.push(id_metodo_pago);
    }

    if (busqueda) {
      sql += ` AND (
        CONCAT(v.serie_comprobante, '-', v.numero_comprobante) LIKE ? ESCAPE '\\\\' OR
        v.numero_comprobante LIKE ? ESCAPE '\\\\' OR
        c.nombre_razon_social LIKE ? ESCAPE '\\\\' OR
        c.numero_documento LIKE ? ESCAPE '\\\\'
      )`;
      const term = `%${escaparLike(busqueda)}%`;
      parametros.push(term, term, term, term);
    }

    sql += ' ORDER BY v.fecha_hora_fin DESC';
    return await bd.consultar(sql, parametros);
  }

  async tomarBloqueo(nombre, conexion) {
    const [filas] = await conexion.query('SELECT GET_LOCK(?, 5) AS adquirido', [nombre]);
    return Number(filas[0]?.adquirido) === 1;
  }

  async liberarBloqueo(nombre, conexion) {
    await conexion.query('SELECT RELEASE_LOCK(?)', [nombre]);
  }

  async buscarPorOperacion(clave, conexion) {
    const [filas] = await conexion.query(
      'SELECT id_venta, hash_operacion FROM ventas WHERE clave_operacion = ?',
      [clave],
    );
    return filas[0] || null;
  }

}
module.exports = new RepositorioVentas();
