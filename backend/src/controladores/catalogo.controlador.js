const servicioCatalogos = require('../servicios/catalogo.servicio.js');

class ControladorCatalogos {
  async obtenerCatalogos(req, res, next) {
    try {
      const [roles, tiposDocumento, metodosPago, tiposComprobante] = await Promise.all([
        servicioCatalogos.obtenerRoles(),
        servicioCatalogos.obtenerTiposDocumento(),
        servicioCatalogos.obtenerMetodosPago(),
        servicioCatalogos.obtenerTiposComprobante(),
      ]);

      return res.status(200).json({
        exito: true,
        datos: {
          negocio: require('../configuracion/negocio.js'),
          roles,
          tipos_documento: tiposDocumento,
          metodos_pago: metodosPago,
          tipos_comprobante: tiposComprobante,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorCatalogos();
