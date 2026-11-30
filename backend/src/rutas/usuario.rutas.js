const express = require('express');
const enrutador = express.Router();
const controladorUsuarios = require('../controladores/usuario.controlador.js');
const {verificarToken} = require('../intermediarios/autenticacion.intermediario');
const {verificarRol} = require('../intermediarios/rol.intermediario');

// Módulo exclusivo de Administrador
enrutador.use(verificarToken, verificarRol(['Administrador']));

enrutador.get('/', controladorUsuarios.listar);
enrutador.get('/metricas', controladorUsuarios.obtenerMetricas);
enrutador.get('/:id', controladorUsuarios.obtener);
enrutador.post('/', controladorUsuarios.crear);
enrutador.put('/:id', controladorUsuarios.actualizar);

module.exports = enrutador;
