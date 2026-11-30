const bd = require('../configuracion/baseDatos.js');

class RepositorioCatalogos {
  async obtenerRoles() {
    return await bd.consultar('SELECT id_rol, nombre FROM roles ORDER BY id_rol ASC');
  }

  async obtenerTiposDocumento() {
    return await bd.consultar(
      'SELECT id_tipo_documento, abreviatura, descripcion FROM tipos_documento ORDER BY id_tipo_documento ASC',
    );
  }

  async obtenerMetodosPago() {
    return await bd.consultar(
      'SELECT id_metodo_pago, nombre FROM metodos_pago ORDER BY id_metodo_pago ASC',
    );
  }

  async obtenerTiposComprobante() {
    return await bd.consultar(
      'SELECT id_tipo_comprobante, nombre FROM tipos_comprobante ORDER BY id_tipo_comprobante ASC',
    );
  }
}

module.exports = new RepositorioCatalogos();
