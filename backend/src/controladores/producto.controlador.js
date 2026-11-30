const servicioProductos = require('../servicios/producto.servicio.js');

class ControladorProductos {
  async listar(req, res, next) {
    try {
      const esCajero = req.usuario.rol === 'Cajero';
      const { busqueda, id_categoria, alerta_stock, estado } = req.query;
      const productos = await servicioProductos.listarProductos(
        { busqueda, id_categoria, alerta_stock, estado },
        esCajero,
      );
      return res.status(200).json({ exito: true, datos: productos });
    } catch (error) {
      next(error);
    }
  }

  async buscarParaPuntoVenta(req, res, next) {
    try {
      const { termino } = req.query;
      const productos = await servicioProductos.buscarParaPuntoVenta(termino);
      return res.status(200).json({ exito: true, datos: productos });
    } catch (error) {
      next(error);
    }
  }

  async obtener(req, res, next) {
    try {
      const esCajero = req.usuario.rol === 'Cajero';
      const producto = await servicioProductos.obtenerProducto(req.params.id, esCajero);
      return res.status(200).json({ exito: true, datos: producto });
    } catch (error) {
      next(error);
    }
  }

  async crear(req, res, next) {
    try {
      const productoNuevo = await servicioProductos.crearProducto(req.body);
      return res.status(201).json({
        exito: true,
        mensaje: 'Producto registrado exitosamente.',
        datos: productoNuevo,
      });
    } catch (error) {
      next(error);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await servicioProductos.actualizarProducto(req.params.id, req.body, req.usuario);
      return res.status(200).json({
        exito: true,
        mensaje: 'Producto actualizado exitosamente.',
        datos: actualizado,
      });
    } catch (error) {
      next(error);
    }
  }

  async obtenerMetricas(req, res, next) {
    try {
      const metricas = await servicioProductos.obtenerMetricas();
      return res.status(200).json({ exito: true, datos: metricas });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorProductos();
