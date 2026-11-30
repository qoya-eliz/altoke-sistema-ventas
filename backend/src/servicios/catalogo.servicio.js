const repositorioCatalogos = require('../repositorios/catalogo.repositorio');
module.exports = {
  obtenerRoles: () => repositorioCatalogos.obtenerRoles(),
  obtenerTiposDocumento: () => repositorioCatalogos.obtenerTiposDocumento(),
  obtenerMetodosPago: () => repositorioCatalogos.obtenerMetodosPago(),
  obtenerTiposComprobante: () => repositorioCatalogos.obtenerTiposComprobante(),
};
