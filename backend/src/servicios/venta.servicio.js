const { presentarComprobante } = require('../utilidades/comprobante');
const crypto = require('crypto');
const datosNegocio = require('../configuracion/negocio.js');
const bd = require('../configuracion/baseDatos.js');
const repositorioVentas = require('../repositorios/venta.repositorio.js');
const repositorioProductos = require('../repositorios/producto.repositorio.js');
const repositorioClientes = require('../repositorios/cliente.repositorio.js');
const repositorioCatalogos = require('../repositorios/catalogo.repositorio.js');
const FabricaComprobantes = require('../comprobantes/FabricaComprobantes.js');
const v = require('../utilidades/validaciones.js');
const { LIMITES, MENSAJES } = require('../utilidades/comunes/catalogo-validaciones.js');

const FILTROS_ID = [
  ['id_tipo_comprobante', 'El tipo de comprobante'],
  ['id_metodo_pago', 'El método de pago'],
];

function validarFiltrosVenta(filtros) {
  const validados = v.validarFechas(filtros);
  for (const [clave, etiqueta] of FILTROS_ID) {
    if (validados[clave]) validados[clave] = v.entero(validados[clave], etiqueta, 1, clave);
  }
  if (validados.busqueda !== undefined && validados.busqueda !== '') {
    if (typeof validados.busqueda !== 'string') {
      throw v.fallo(MENSAJES.longitudMaxima('La búsqueda', LIMITES.busqueda), 400, 'busqueda');
    }
    if (validados.busqueda.trim().length > LIMITES.busqueda) {
      throw v.fallo(MENSAJES.longitudMaxima('La búsqueda', LIMITES.busqueda), 400, 'busqueda');
    }
  }
  return validados;
}

class ServicioVentas {
  async registrarVenta(id_usuario, carga, responsable = {}) {
    const id_cliente = v.entero(carga.id_cliente, 'El cliente', 1);
    const id_tipo_comprobante = v.entero(
      carga.id_tipo_comprobante,
      'El tipo de comprobante',
      1,
    );
    const id_metodo_pago = v.entero(carga.id_metodo_pago, 'El método de pago', 1);
    const idOperacion = v.texto(
      carga.clave_operacion,
      'El identificador de la operación',
      64,
    );
    if (!/^[A-Za-z0-9_-]{16,64}$/.test(idOperacion)) {
      throw v.fallo('El identificador de la operación no es válido.');
    }
    if (!Array.isArray(carga.articulos) || !carga.articulos.length) {
      throw v.fallo('El carrito de compras está vacío.');
    }
    const articulos = carga.articulos
      .map((articulo) => ({
        id_producto: v.entero(articulo.id_producto, 'El producto', 1),
        cantidad: v.entero(articulo.cantidad, 'La cantidad', 1),
        precio_unitario:
          articulo.precio_unitario === undefined
            ? undefined
            : v.importeValido(articulo.precio_unitario, 'El precio unitario') / 100,
      }))
      .sort((a, b) => a.id_producto - b.id_producto);
    if (new Set(articulos.map((i) => i.id_producto)).size !== articulos.length) {
      throw v.fallo('El carrito contiene líneas repetidas del mismo producto.');
    }
    const clave_operacion = crypto
      .createHash('sha256')
      .update(`${id_usuario}:${idOperacion}`)
      .digest('hex');
    const hash_operacion = crypto
      .createHash('sha256')
      .update(
        JSON.stringify({
          id_cliente,
          id_tipo_comprobante,
          id_metodo_pago,
          articulos,
          monto_recibido: carga.monto_recibido,
        }),
      )
      .digest('hex');
    const tipo = (await repositorioCatalogos.obtenerTiposComprobante()).find(
      (t) => t.id_tipo_comprobante === id_tipo_comprobante,
    );
    const metodoElegido = (await repositorioCatalogos.obtenerMetodosPago()).find(
      (t) => t.id_metodo_pago === id_metodo_pago,
    );
    if (!tipo || !metodoElegido) {
      throw v.fallo('Tipo de comprobante o método de pago inválido.');
    }
    let conexion;
    let iniciada = false;
    const bloqueos = [];
    try {
      conexion = await bd.obtenerConexion();
      const bloquear = async (nombre) => {
        if (!(await repositorioVentas.tomarBloqueo(nombre, conexion))) {
          const error = v.fallo(
            'La operación está siendo procesada. Reintente con la misma venta.',
            409,
          );
          error.codigo = 'OPERACION_PENDIENTE';
          throw error;
        }
        bloqueos.push(nombre);
      };
      await bloquear(`op:${clave_operacion.slice(0, 60)}`);
      const registrada = await repositorioVentas.buscarPorOperacion(clave_operacion, conexion);
      if (registrada) {
        if (registrada.hash_operacion !== hash_operacion) {
          throw v.fallo(
            'La operación ya fue utilizada con otros datos. No se registró otra venta.',
            409,
          );
        }
        return presentarComprobante(await repositorioVentas.buscarPorId(registrada.id_venta, conexion));
      }
      const serie = FabricaComprobantes.crear(tipo.nombre, { cliente: {} }).obtenerSerie();
      // Se serializa el correlativo por serie, incluso cuando aún no existen ventas.
      await bloquear(`serie:${serie}`);
      await conexion.beginTransaction();
      iniciada = true;
      const cliente = await repositorioClientes.buscarPorId(id_cliente, conexion);
      if (!cliente || !cliente.estado) {
        throw v.fallo('Seleccione un cliente activo.');
      }
      FabricaComprobantes.crear(tipo.nombre, {
        cliente: cliente,
        articulos,
        metodoPago: metodoElegido,
      }).validar();
      let totalCentimos = 0;
      const detalles = [];
      for (const articulo of articulos) {
        const p = await repositorioProductos.buscarPorId(articulo.id_producto, conexion);
        if (!p || !p.estado || !p.categoria_estado) {
          throw v.fallo('Uno de los productos ya no está activo.');
        }
        if (p.stock < articulo.cantidad) {
          throw v.fallo(`Stock insuficiente para '${p.nombre}'. Disponible: ${p.stock}.`);
        }
        const precio = v.importeValido(p.precio_venta, 'El precio del producto', false);
        if (
          articulo.precio_unitario !== undefined &&
          v.importeValido(articulo.precio_unitario) !== precio
        ) {
          throw v.fallo(
            `El precio de '${p.nombre}' cambió. Retire el producto y vuelva a agregarlo para confirmar el importe.`,
            409,
          );
        }
        const importe = precio * articulo.cantidad;
        totalCentimos += importe;
        detalles.push({
          id_producto: p.id_producto,
          producto_nombre: p.nombre,
          cod_producto: p.cod_producto,
          categoria_nombre: p.categoria,
          cantidad: articulo.cantidad,
          precio_unitario: precio / 100,
          subtotal: importe / 100,
        });
      }
      if (!Number.isSafeInteger(totalCentimos) || totalCentimos > 9999999999) {
        throw v.fallo('El total excede el importe permitido.');
      }
      const enEfectivo = metodoElegido.nombre.toLowerCase() === 'efectivo';
      const recibido = enEfectivo
        ? v.importeValido(carga.monto_recibido, 'El monto recibido')
        : totalCentimos;
      if (recibido < totalCentimos) {
        throw v.fallo('El monto recibido es insuficiente para completar la venta.');
      }
      const ahora = new Date();
      const inicioVenta = carga.fecha_hora_inicio ? new Date(carga.fecha_hora_inicio) : ahora;
      if (Number.isNaN(inicioVenta.getTime()) || inicioVenta > ahora) {
        throw v.fallo('La fecha de inicio de atención no es válida.');
      }
      const subtotal = Math.round(totalCentimos / 1.18);
      const tiempo = Math.floor((ahora - inicioVenta) / 1000);
      if (tiempo > 2147483647) {
        throw v.fallo('El tiempo de atención está fuera de rango.');
      }
      const numero = await repositorioVentas.siguienteCorrelativo(serie, conexion);
      const snapshot_comprobante = {
        negocio: datosNegocio,
        cliente_nombre: cliente.nombre_razon_social,
        cliente_documento: cliente.numero_documento,
        cliente_tipo_documento: cliente.tipo_documento,
        cajero_nombre:
          responsable.nombre_completo ||
          [responsable.nombres, responsable.apellidos].filter(Boolean).join(' '),
        nom_usuario: responsable.nom_usuario,
        articulos: detalles,
      };
      const id = await repositorioVentas.crearVenta(
        {
          id_usuario,
          id_cliente,
          id_tipo_comprobante,
          id_metodo_pago,
          serie_comprobante: serie,
          numero_comprobante: numero,
          subtotal: subtotal / 100,
          monto_igv: (totalCentimos - subtotal) / 100,
          total: totalCentimos / 100,
          monto_recibido: recibido / 100,
          vuelto: (recibido - totalCentimos) / 100,
          tiempo_atencion_seg: tiempo,
          fecha_hora_inicio: inicioVenta,
          fecha_hora_fin: ahora,
          clave_operacion,
          hash_operacion,
          snapshot_comprobante,
        },
        conexion,
      );
      for (const articulo of detalles) {
        await repositorioVentas.crearDetalle({ ...articulo, id_venta: id }, conexion);
        if (!(await repositorioProductos.descontarStock(articulo.id_producto, articulo.cantidad, conexion))) {
          throw v.fallo('El stock cambió durante el cobro. Reintente la venta.', 409);
        }
      }
      // Leer con la misma conexión antes del COMMIT evita informar un fallo después de guardar.
      const resultado = await repositorioVentas.buscarPorId(id, conexion);
      const comprobanteCompleto = presentarComprobante(resultado);
      await conexion.commit();
      iniciada = false;
      return comprobanteCompleto;
    } catch (error) {
      if (iniciada) {
        try {
          await conexion.rollback();
        } catch {}
      }
      throw error;
    } finally {
      if (conexion) {
        for (const nombre of bloqueos.reverse()) {
          try {
            await repositorioVentas.liberarBloqueo(nombre, conexion);
          } catch {}
        }
        conexion.release();
      }
    }
  }

  async obtenerVenta(id) {
    const venta = await repositorioVentas.buscarPorId(v.entero(id, 'La venta', 1));
    if (!venta) {
      throw v.fallo('Venta no encontrada.', 404);
    }
    return presentarComprobante(venta);
  }

  async listarVentas(filtros) {
    return repositorioVentas.listar(validarFiltrosVenta(filtros));
  }

}
module.exports = new ServicioVentas();
