const bd = require('../configuracion/baseDatos.js');

// Consultas de los reportes. Solo lectura: ningún método modifica datos.
// Las ventas consideradas son siempre las de estado COMPLETADA.

const EXPRESION_PERIODO = {
  dia: "DATE_FORMAT(v.fecha_hora_fin, '%Y-%m-%d')",
  mes: "DATE_FORMAT(v.fecha_hora_fin, '%Y-%m')",
};

// Agrega las condiciones de rango de fechas sobre una columna de fecha y hora.
function condicionFechas(columna, desde, hasta, parametros) {
  let sql = '';
  if (desde) {
    sql += ` AND DATE(${columna}) >= ?`;
    parametros.push(desde);
  }
  if (hasta) {
    sql += ` AND DATE(${columna}) <= ?`;
    parametros.push(hasta);
  }
  return sql;
}

// Filtro opcional por cajero.
function condicionCajero(id_usuario, parametros) {
  if (!id_usuario) return '';
  parametros.push(id_usuario);
  return ' AND v.id_usuario = ?';
}

class RepositorioReportes {
  async listarVentas({ desde, hasta, numero }) {
    const parametros = [];
    let sql = `
      SELECT v.id_venta, v.fecha_hora_fin,
             CONCAT(v.serie_comprobante, '-', v.numero_comprobante) AS comprobante,
             tc.nombre AS tipo_comprobante, c.nombre_razon_social AS cliente,
             mp.nombre AS metodo_pago, CONCAT(u.nombres, ' ', u.apellidos) AS cajero,
             v.total
      FROM ventas v
      INNER JOIN clientes c ON c.id_cliente = v.id_cliente
      INNER JOIN usuarios u ON u.id_usuario = v.id_usuario
      INNER JOIN metodos_pago mp ON mp.id_metodo_pago = v.id_metodo_pago
      INNER JOIN tipos_comprobante tc ON tc.id_tipo_comprobante = v.id_tipo_comprobante
      WHERE v.estado = 'COMPLETADA'
      ${condicionFechas('v.fecha_hora_fin', desde, hasta, parametros)}
    `;
    if (numero) {
      sql += " AND CONCAT(v.serie_comprobante, '-', v.numero_comprobante) LIKE ?";
      parametros.push(`%${numero}%`);
    }
    sql += ' ORDER BY v.fecha_hora_fin ASC, v.id_venta ASC';
    return bd.consultar(sql, parametros);
  }

  // Ventas y tiempo de atención sumado, por día o por mes.
  async ventasAgrupadas({ desde, hasta, agrupar, id_usuario }) {
    const parametros = [];
    const sql = `
      SELECT ${EXPRESION_PERIODO[agrupar]} AS periodo,
             COUNT(*) AS cantidad_ventas,
             SUM(v.tiempo_atencion_seg) AS tiempo_total
      FROM ventas v
      WHERE v.estado = 'COMPLETADA'
      ${condicionFechas('v.fecha_hora_fin', desde, hasta, parametros)}
      ${condicionCajero(id_usuario, parametros)}
      GROUP BY periodo
      ORDER BY periodo ASC
    `;
    return bd.consultar(sql, parametros);
  }

  // Usuarios con al menos una venta, para el filtro del TA.
  async cajerosConVentas() {
    const sql = `
      SELECT u.id_usuario, CONCAT(u.nombres, ' ', u.apellidos) AS nombre
      FROM usuarios u
      WHERE EXISTS (SELECT 1 FROM ventas v WHERE v.id_usuario = u.id_usuario AND v.estado = 'COMPLETADA')
      ORDER BY nombre ASC
    `;
    return bd.consultar(sql, []);
  }

  // Ventas por franja horaria (hora del día), para identificar la hora pico.
  async ventasPorHora({ desde, hasta }) {
    const parametros = [];
    const sql = `
      SELECT HOUR(v.fecha_hora_fin) AS hora, COUNT(*) AS cantidad_ventas
      FROM ventas v
      WHERE v.estado = 'COMPLETADA'
      ${condicionFechas('v.fecha_hora_fin', desde, hasta, parametros)}
      GROUP BY hora
      ORDER BY hora ASC
    `;
    return bd.consultar(sql, parametros);
  }

  // Ingresos de todos los meses con ventas, para la variación porcentual (VPV).
  async ingresosMensuales() {
    const sql = `
      SELECT DATE_FORMAT(v.fecha_hora_fin, '%Y-%m') AS mes, SUM(v.total) AS ingresos
      FROM ventas v
      WHERE v.estado = 'COMPLETADA'
      GROUP BY mes
      ORDER BY mes ASC
    `;
    return bd.consultar(sql, []);
  }

  // Unidades vendidas por producto, para el índice de demanda (IDP).
  async unidadesPorProducto({ desde, hasta }) {
    const parametros = [];
    const sql = `
      SELECT p.id_producto, p.nombre AS producto, cat.nombre AS categoria,
             SUM(dv.cantidad) AS unidades
      FROM detalle_ventas dv
      INNER JOIN ventas v ON v.id_venta = dv.id_venta
      INNER JOIN productos p ON p.id_producto = dv.id_producto
      INNER JOIN categorias cat ON cat.id_categoria = p.id_categoria
      WHERE v.estado = 'COMPLETADA'
      ${condicionFechas('v.fecha_hora_fin', desde, hasta, parametros)}
      GROUP BY p.id_producto
      ORDER BY unidades DESC, p.nombre ASC
    `;
    return bd.consultar(sql, parametros);
  }

  // Desactivaciones registradas; las eliminaciones físicas nunca se incluyen.
  async eliminacionesLogicas({ desde, hasta, tabla }) {
    const parametros = [];
    let sql = `
      SELECT re.fecha_eliminacion, re.tabla_origen, re.descripcion, u.nom_usuario
      FROM registros_eliminados re
      LEFT JOIN usuarios u ON u.id_usuario = re.id_usuario
      WHERE re.tipo_eliminacion = 'LOGICA'
      ${condicionFechas('re.fecha_eliminacion', desde, hasta, parametros)}
    `;
    if (tabla) {
      sql += ' AND re.tabla_origen = ?';
      parametros.push(tabla);
    }
    sql += ' ORDER BY re.fecha_eliminacion DESC, re.id_registro_eliminado DESC';
    return bd.consultar(sql, parametros);
  }

  // Ingresos del periodo por producto vendido, esté activo o inactivo.
  async ingresosPorProducto({ desde, hasta, id_categoria }) {
    const parametros = [];
    let sql = `
      SELECT p.cod_producto, p.nombre AS producto, cat.nombre AS categoria,
             SUM(dv.cantidad) AS unidades, SUM(dv.subtotal) AS ingresos
      FROM detalle_ventas dv
      INNER JOIN ventas v ON v.id_venta = dv.id_venta
      INNER JOIN productos p ON p.id_producto = dv.id_producto
      INNER JOIN categorias cat ON cat.id_categoria = p.id_categoria
      WHERE v.estado = 'COMPLETADA'
      ${condicionFechas('v.fecha_hora_fin', desde, hasta, parametros)}
    `;
    if (id_categoria) {
      sql += ' AND p.id_categoria = ?';
      parametros.push(id_categoria);
    }
    sql += ' GROUP BY p.id_producto HAVING ingresos > 0 ORDER BY ingresos DESC, p.nombre ASC';
    return bd.consultar(sql, parametros);
  }
}

module.exports = new RepositorioReportes();
