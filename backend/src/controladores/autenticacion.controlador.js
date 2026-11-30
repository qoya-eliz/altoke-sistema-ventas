const servicioAutenticacion = require('../servicios/autenticacion.servicio.js');

class ControladorAutenticacion {
  async iniciarSesion(req, res, next) {
    try {
      const { nom_usuario, contrasena } = req.body;
      const resultado = await servicioAutenticacion.iniciarSesion(nom_usuario, contrasena);
      return res.status(200).json({
        exito: true,
        mensaje: 'Sesión iniciada correctamente.',
        datos: resultado,
      });
    } catch (error) {
      next(error);
    }
  }

  async perfil(req, res, next) {
    try {
      return res.status(200).json({
        exito: true,
        datos: req.usuario,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorAutenticacion();
