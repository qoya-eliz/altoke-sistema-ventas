const express = require('express');
const enrutador = express.Router();
const controladorReportes = require('../controladores/reporte.controlador.js');
const { verificarToken } = require('../intermediarios/autenticacion.intermediario');
const { verificarRol } = require('../intermediarios/rol.intermediario');

// Todos los reportes son exclusivos del Administrador
enrutador.use(verificarToken, verificarRol(['Administrador']));

enrutador.get('/', controladorReportes.listarTipos);
enrutador.get('/:tipo', controladorReportes.generar);
enrutador.get('/:tipo/pdf', controladorReportes.exportarPdf);

module.exports = enrutador;
