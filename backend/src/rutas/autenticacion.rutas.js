const express = require('express');
const enrutador = express.Router();
const controladorAutenticacion = require('../controladores/autenticacion.controlador.js');
const { verificarToken } = require('../intermediarios/autenticacion.intermediario.js');

enrutador.post('/iniciar-sesion', controladorAutenticacion.iniciarSesion);
enrutador.get('/perfil', verificarToken, controladorAutenticacion.perfil);

module.exports = enrutador;
