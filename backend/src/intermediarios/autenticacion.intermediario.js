const { obtenerClaveJwt } = require('../configuracion/autenticacion.js');
const jwt = require('jsonwebtoken');
const repositorioUsuarios = require('../repositorios/usuario.repositorio');

// Middleware para verificar la validez del token JWT
const verificarToken = async (req, res, next) => {
  try {
    const cabeceraAutorizacion = req.headers['authorization'];
    if (!cabeceraAutorizacion) {
      return res.status(401).json({
        exito: false,
        mensaje: 'Acceso no autorizado: No se proporcionó token de autenticación.',
      });
    }

    const token = cabeceraAutorizacion.startsWith('Bearer ') ? cabeceraAutorizacion.slice(7) : cabeceraAutorizacion;

    const secreto = obtenerClaveJwt();
    const decodificado = jwt.verify(token, secreto);

    // Validar existencia y estado activo en la base de datos
    const identidad = await repositorioUsuarios.buscarPorId(decodificado.id_usuario);
    const usuarios = identidad ? [identidad] : [];

    if (usuarios.length === 0) {
      return res.status(401).json({
        exito: false,
        mensaje: 'Acceso denegado: El usuario no existe.',
      });
    }

    const usuario = usuarios[0];
    if (!usuario.estado) {
      return res.status(403).json({
        exito: false,
        mensaje: 'Acceso denegado: Usuario inactivo. Contacte al Administrador.',
        codigo: 'USUARIO_INACTIVO',
      });
    }

    req.usuario = {
      id_usuario: usuario.id_usuario,
      id_rol: usuario.id_rol,
      rol: usuario.rol,
      nom_usuario: usuario.nom_usuario,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      nombre_completo: `${usuario.nombres} ${usuario.apellidos}`.trim(),
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        exito: false,
        mensaje: 'Sesión expirada. Por favor inicie sesión nuevamente.',
      });
    }
    return res.status(401).json({
      exito: false,
      mensaje: 'Token de autenticación inválido o manipulado.',
    });
  }
};

module.exports = { verificarToken };
