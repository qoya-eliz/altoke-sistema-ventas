const express = require('express');
const router = express.Router();
const controladorCatalogos = require('../controladores/catalogo.controlador.js');
const { verificarToken } = require('../intermediarios/autenticacion.intermediario.js');

router.get('/', verificarToken, controladorCatalogos.obtenerCatalogos);

module.exports = router;
