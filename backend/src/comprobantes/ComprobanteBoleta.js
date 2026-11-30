const ComprobanteBase = require('./ComprobanteBase');
const { CLIENTE_GENERICO } = require('../utilidades/comunes/catalogo-validaciones.js');
class ComprobanteBoleta extends ComprobanteBase {
  obtenerSerie() {
    return 'B001';
  }

  validar() {
    // Boleta permite DNI, CE o el cliente genérico
    if (!this.cliente) {
      throw Object.assign(
        new Error(
          `Para emitir Boleta de Venta debe seleccionarse un cliente válido o ${CLIENTE_GENERICO}.`,
        ),
        { estadoHttp: 400 },
      );
    }
    return true;
  }
}

module.exports = ComprobanteBoleta;
