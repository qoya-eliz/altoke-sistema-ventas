const { numeroDocumentoValido } = require('../utilidades/validaciones');
const ComprobanteBase = require('./ComprobanteBase');
class ComprobanteFactura extends ComprobanteBase {
  obtenerSerie() {
    return 'F001';
  }

  validar() {
    // Factura exige obligatoriamente cliente con RUC válido (11 dígitos numéricos)
    if (!this.cliente) {
      throw Object.assign(
        new Error('Para emitir Factura es obligatorio asociar un cliente con RUC.'),
        { estadoHttp: 400 },
      );
    }

    const documentoPdf = (this.cliente.numero_documento || '').trim();
    const tipo = (
      this.cliente.tipo_documento ||
      this.cliente.tipo_documento_abreviatura ||
      ''
    ).toUpperCase();

    if (tipo !== 'RUC') {
      throw Object.assign(
        new Error(
          'Para emitir Factura el cliente debe contar con un RUC válido de 11 dígitos.',
        ),
        { estadoHttp: 400 },
      );
    }

    numeroDocumentoValido('RUC', documentoPdf);

    return true;
  }
}

module.exports = ComprobanteFactura;
