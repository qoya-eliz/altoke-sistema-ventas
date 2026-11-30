const express = require('express');
const enrutador = express.Router();
const controladorProductos = require('../controladores/producto.controlador.js');
const {verificarToken} = require('../intermediarios/autenticacion.intermediario');
const {verificarRol} = require('../intermediarios/rol.intermediario');

enrutador.use(verificarToken, verificarRol(['Administrador', 'Cajero']));

enrutador.get('/', controladorProductos.listar);
enrutador.get('/buscar-punto-venta', controladorProductos.buscarParaPuntoVenta);
enrutador.get('/metricas', verificarRol(['Administrador']), controladorProductos.obtenerMetricas);
enrutador.get('/:id', controladorProductos.obtener);

// Alta y modificación: exclusivo de Administrador
enrutador.post('/', verificarRol(['Administrador']), controladorProductos.crear);
enrutador.put('/:id', verificarRol(['Administrador']), controladorProductos.actualizar);

module.exports = enrutador;
