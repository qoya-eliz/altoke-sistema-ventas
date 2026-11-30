const express = require('express');
const enrutador = express.Router();
const controladorVentas = require('../controladores/venta.controlador.js');
const {verificarToken} = require('../intermediarios/autenticacion.intermediario');
const {verificarRol} = require('../intermediarios/rol.intermediario');

enrutador.use(verificarToken, verificarRol(['Administrador', 'Cajero']));

// Registro de ventas (POS)
enrutador.post('/', verificarRol(['Cajero']), controladorVentas.crearVenta);

// Historial de ventas
enrutador.get('/', controladorVentas.listar);

// Detalle de venta y ticket
enrutador.get('/:id', controladorVentas.obtener);
enrutador.get('/:id/comprobante-pdf', controladorVentas.descargarComprobantePdf);

module.exports = enrutador;
