const repositorioProductos = require('../repositorios/producto.repositorio.js');
const repositorioCategorias = require('../repositorios/categoria.repositorio.js');
const v = require('../utilidades/validaciones.js');
const { registrarDesactivacion } = require('../utilidades/auditoria.js');
const repositorioRegistrosEliminados = require('../repositorios/registroEliminado.repositorio.js');
const { LIMITES, MENSAJES, formatearCodigoInterno, errorStockMinimo, errorNombreProducto } = require('../utilidades/comunes/catalogo-validaciones.js');

class ServicioProductos {
  async listarProductos(filtros, esCajero = false) {
    return repositorioProductos.listar({ ...filtros, soloActivos: esCajero });
  }

  async buscarParaPuntoVenta(termino) {
    if (typeof termino !== 'string' || !termino.trim()) {
      return [];
    }
    const encontrados = await repositorioProductos.buscarActivos(termino);
    if (!encontrados.length) {
      // Código exacto de un producto desactivado: se avisa en lugar de "sin resultados".
      const datosLimpios = termino.trim();
      let exacto = null;
      if (/^\d{13}$/.test(datosLimpios)) exacto = await repositorioProductos.buscarPorCodigoBarras(datosLimpios);
      else if (/^ALT-\d{4}$/i.test(datosLimpios)) exacto = await repositorioProductos.buscarPorCodigo(datosLimpios.toUpperCase());
      if (exacto && !(exacto.estado && exacto.categoria_estado)) throw v.fallo(MENSAJES.productoInactivo, 409);
    }
    return encontrados;
  }

  async obtenerProducto(id, esCajero = false) {
    const p = await repositorioProductos.buscarPorId(v.entero(id, 'El producto', 1));
    if (!p) {
      throw v.fallo('Producto no encontrado.', 404);
    }
    if (esCajero && !(p.estado && p.categoria_estado)) {
      throw v.fallo('El producto no está disponible.', 403);
    }
    p.tieneVentas = await repositorioProductos.tieneVentas(p.id_producto);
    return p;
  }

  // El nombre solo se corrige si el producto no tiene ventas.
  async validarNombre(valor, anterior) {
    if (anterior && (valor === undefined || String(valor).trim() === anterior.nombre)) {
      return anterior.nombre;
    }
    if (anterior && anterior.tieneVentas) {
      throw v.fallo(MENSAJES.nombreConVentas, 400, 'nombre');
    }
    const nombre = v.texto(valor, 'El nombre del producto', 150, 'nombre').normalize('NFC').replace(/ {2,}/g, ' ');
    const error = errorNombreProducto(nombre);
    if (error) throw v.fallo(error, 400, 'nombre');
    if (await repositorioProductos.buscarPorNombre(nombre, anterior?.id_producto)) {
      throw v.fallo(MENSAJES.nombreProductoRepetido, 400, 'nombre');
    }
    return nombre;
  }

  async validarDatos(datos, anterior = null) {
    const id_categoria = v.entero(
      datos.id_categoria ?? anterior?.id_categoria,
      'La categoría',
      1,
      'id_categoria',
    );
    const categoria = await repositorioCategorias.buscarPorId(id_categoria);
    const quedaActivo = v.activo(datos.estado, anterior?.estado ?? true);
    if (!categoria || (!categoria.estado && (quedaActivo || id_categoria !== anterior?.id_categoria))) {
      throw v.fallo('Seleccione una categoría activa.', 400, 'id_categoria');
    }
    if (!anterior && datos.cod_producto !== undefined) {
      throw v.fallo(MENSAJES.codigoInternoAutomatico, 400, 'cod_producto');
    }
    if (anterior && datos.cod_producto !== undefined && datos.cod_producto !== anterior.cod_producto) {
      throw v.fallo(MENSAJES.codigoProductoFijo, 400, 'cod_producto');
    }
    const codigo_barras = v.codigoBarras(datos.codigo_barras);
    const nombre = await this.validarNombre(datos.nombre, anterior);
    const descripcion = v.descripcionOpcional(datos.descripcion);
    const precio_venta = v.importeValido(datos.precio_venta, 'El precio de venta', false, 'precio_venta') / 100;
    const stock = v.entero(datos.stock, 'El stock', 0, 'stock');
    if (stock > LIMITES.stock_maximo) {
      throw v.fallo(`El stock debe ser un número entero entre 0 y ${LIMITES.stock_maximo}.`, 400, 'stock');
    }
    const stock_minimo = v.entero(
      datos.stock_minimo ?? anterior?.stock_minimo ?? LIMITES.stock_minimo_predeterminado,
      'El stock mínimo',
      0,
      'stock_minimo',
    );
    // Se compara solo al registrar o si cambia el stock o el mínimo.
    const cambiaStock = Boolean(anterior) && String(datos.stock_original) !== String(stock);
    if (!anterior || cambiaStock || stock_minimo !== anterior.stock_minimo) {
      const stockFinal = !anterior || cambiaStock ? stock : anterior.stock;
      const error = errorStockMinimo(stock_minimo, stockFinal);
      if (error) throw v.fallo(error, 400, 'stock_minimo');
    }
    const existente = await repositorioProductos.buscarPorCodigoBarras(codigo_barras);
    if (existente && existente.id_producto !== anterior?.id_producto) {
      throw v.fallo(MENSAJES.codigoBarrasDuplicado, 400, 'codigo_barras');
    }
    return {
      id_categoria,
      codigo_barras,
      nombre,
      descripcion,
      precio_venta,
      stock,
      stock_minimo,
      estado: quedaActivo,
    };
  }

  async crearProducto(datos) {
    const datosLimpios = await this.validarDatos(datos);
    datosLimpios.cod_producto = formatearCodigoInterno(await repositorioProductos.siguienteNumeroInterno());
    return repositorioProductos.buscarPorId(await repositorioProductos.crear(datosLimpios));
  }

  async actualizarProducto(id, datos, usuario = null) {
    const anterior = await this.obtenerProducto(id);
    const datosLimpios = await this.validarDatos(datos, anterior);
    const original = v.entero(datos.stock_original, 'El stock original');
    datosLimpios.actualizar_stock = datosLimpios.stock !== original;
    datosLimpios.stock_original = original;
    // La actualización y su auditoría se guardan juntas.
    await repositorioRegistrosEliminados.enTransaccion(async (conexion) => {
      if (!(await repositorioProductos.actualizar(id, datosLimpios, conexion))) {
        throw v.fallo(
          'El stock cambió durante la edición. Cierre el formulario, actualice la lista y vuelva a editar.',
          409,
        );
      }
      // Eliminación lógica: el producto se desactiva, no se borra.
      if (anterior.estado && !datosLimpios.estado) {
        await registrarDesactivacion({
          tabla_origen: 'productos',
          id_origen: anterior.id_producto,
          descripcion: `${anterior.cod_producto} - ${datosLimpios.nombre}`,
          datos_registro: {
            cod_producto: anterior.cod_producto,
            codigo_barras: datosLimpios.codigo_barras,
            nombre: datosLimpios.nombre,
            categoria: anterior.categoria,
            precio_venta: datosLimpios.precio_venta,
            stock: datosLimpios.stock,
          },
          usuario,
        }, conexion);
      }
    });
    return repositorioProductos.buscarPorId(id);
  }

  async obtenerMetricas() {
    return repositorioProductos.obtenerMetricas();
  }
}
module.exports = new ServicioProductos();
