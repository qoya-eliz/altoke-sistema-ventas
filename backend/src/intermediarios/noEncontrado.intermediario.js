module.exports = (req, res) =>
  res
    .status(404)
    .json({
      exito: false,
      mensaje: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    });
