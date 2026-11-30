const datosNegocio = require('../configuracion/negocio');

// Completa los datos del negocio que muestra el comprobante.
function presentarComprobante(venta) {
  const negocio = { ...datosNegocio, ...venta.negocio, ruc: venta.negocio?.ruc || datosNegocio.ruc };
  return { ...venta, negocio };
}

module.exports = { presentarComprobante };
