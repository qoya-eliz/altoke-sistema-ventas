const express = require('express');
const enrutador = express.Router();
const controladorClientes = require('../controladores/cliente.controlador.js');
const {verificarToken} = require('../intermediarios/autenticacion.intermediario');
const {verificarRol} = require('../intermediarios/rol.intermediario');

// Ambos roles pueden acceder a clientes (con filtrado interno por rol)
enrutador.use(verificarToken, verificarRol(['Administrador', 'Cajero']));

enrutador.get('/', controladorClientes.listar);
enrutador.get('/metricas', verificarRol(['Administrador']), controladorClientes.obtenerMetricas);
enrutador.get('/buscar', controladorClientes.buscarPorDocumento);
enrutador.get('/:id', controladorClientes.obtener);

// Alta de cliente: permitido a Administrador y a Cajero (desde el modal de venta POS)
enrutador.post('/', controladorClientes.crear);

// Modificación: exclusivo de Administrador
enrutador.put('/:id', verificarRol(['Administrador']), controladorClientes.actualizar);

// Eliminación física (solo sin ventas registradas): exclusivo de Administrador
enrutador.delete('/:id', verificarRol(['Administrador']), controladorClientes.eliminar);

module.exports = enrutador;
