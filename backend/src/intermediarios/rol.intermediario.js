const verificarRol = (rolesPermitidos = []) => {
  return (req, res, next) => {
    if (!req.usuario || !rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({
        exito: false,
        mensaje: `Acceso restringido: Se requiere rol [${rolesPermitidos.join(', ')}]. Su rol actual es '${req.usuario ? req.usuario.rol : 'No definido'}'.`,
      });
    }
    next();
  };
};

module.exports = { verificarRol };
