const servicioCategorias = require('../servicios/categoria.servicio.js');

class ControladorCategorias {
  async listar(req, res, next) {
    try {
      const esCajero = req.usuario.rol === 'Cajero';
      const { busqueda, estado } = req.query;
      const categorias = await servicioCategorias.listarCategorias(
        { busqueda, estado },
        esCajero,
      );
      return res.status(200).json({ exito: true, datos: categorias });
    } catch (error) {
      next(error);
    }
  }

  async obtener(req, res, next) {
    try {
      const categoria = await servicioCategorias.obtenerCategoria(
        req.params.id,
        req.usuario.rol === 'Cajero',
      );
      return res.status(200).json({ exito: true, datos: categoria });
    } catch (error) {
      next(error);
    }
  }

  async crear(req, res, next) {
    try {
      const categoriaNueva = await servicioCategorias.crearCategoria(req.body);
      return res.status(201).json({
        exito: true,
        mensaje: 'Categoría registrada exitosamente.',
        datos: categoriaNueva,
      });
    } catch (error) {
      next(error);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await servicioCategorias.actualizarCategoria(req.params.id, req.body, req.usuario);
      return res.status(200).json({
        exito: true,
        mensaje: 'Categoría actualizada exitosamente.',
        datos: actualizado,
      });
    } catch (error) {
      next(error);
    }
  }

  async eliminar(req, res, next) {
    try {
      const categoria = await servicioCategorias.eliminarCategoria(req.params.id, req.usuario);
      return res.status(200).json({
        exito: true,
        mensaje: `La categoría '${categoria.nombre}' fue eliminada definitivamente. Productos eliminados: ${categoria.productosEliminados}.`,
        datos: { productos_eliminados: categoria.productosEliminados },
      });
    } catch (error) {
      next(error);
    }
  }

  async obtenerMetricas(req, res, next) {
    try {
      const metricas = await servicioCategorias.obtenerMetricas();
      return res.status(200).json({ exito: true, datos: metricas });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorCategorias();
