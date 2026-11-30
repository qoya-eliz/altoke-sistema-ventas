class ComprobanteBase {
  constructor(datos) {
    this.cliente = datos.cliente;
    this.articulos = datos.articulos;
    this.metodoPago = datos.metodoPago;
  }

  validar() {
    throw Object.assign(new Error('Cada tipo de comprobante debe definir su validación.'), {
      estadoHttp: 400,
    });
  }

  obtenerSerie() {
    throw Object.assign(new Error('Cada tipo de comprobante debe definir su serie.'), {
      estadoHttp: 400,
    });
  }
}

module.exports = ComprobanteBase;
