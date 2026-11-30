const servicioUsuarios = require('../servicios/usuario.servicio.js');

class ControladorUsuarios {
  async listar(req, res, next) {
    try {
      const { busqueda, id_rol, estado } = req.query;
      const usuarios = await servicioUsuarios.listarUsuarios({ busqueda, id_rol, estado });
      return res.status(200).json({ exito: true, datos: usuarios });
    } catch (error) {
      next(error);
    }
  }

  async obtener(req, res, next) {
    try {
      const usuario = await servicioUsuarios.obtenerUsuario(req.params.id);
      return res.status(200).json({ exito: true, datos: usuario });
    } catch (error) {
      next(error);
    }
  }

  async crear(req, res, next) {
    try {
      const usuarioNuevo = await servicioUsuarios.crearUsuario(req.body);
      return res.status(201).json({
        exito: true,
        mensaje: 'Usuario registrado exitosamente.',
        datos: usuarioNuevo,
      });
    } catch (error) {
      next(error);
    }
  }

  async actualizar(req, res, next) {
    try {
      const usuarioActualizado = await servicioUsuarios.actualizarUsuario(req.params.id, req.body, req.usuario);
      return res.status(200).json({
        exito: true,
        mensaje: 'Datos del usuario actualizados exitosamente.',
        datos: usuarioActualizado,
      });
    } catch (error) {
      next(error);
    }
  }

  async obtenerMetricas(req, res, next) {
    try {
      const metricas = await servicioUsuarios.obtenerMetricas();
      return res.status(200).json({ exito: true, datos: metricas });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorUsuarios();
