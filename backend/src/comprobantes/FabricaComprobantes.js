// Fábrica simple.
const ComprobanteBoleta = require('./ComprobanteBoleta');
const ComprobanteFactura = require('./ComprobanteFactura');
class FabricaComprobantes {
  static crear(tipoComprobanteNombre, datos) {
    const nombre = (tipoComprobanteNombre || '').trim().toLowerCase();
    if (nombre === 'factura' || nombre === '2') {
      return new ComprobanteFactura(datos);
    }
    if (nombre === 'boleta' || nombre === '1') {
      return new ComprobanteBoleta(datos);
    }
    throw Object.assign(
      new Error(`Tipo de comprobante desconocido: ${tipoComprobanteNombre}`),
      { estadoHttp: 400 },
    );
  }
}

module.exports = FabricaComprobantes;
