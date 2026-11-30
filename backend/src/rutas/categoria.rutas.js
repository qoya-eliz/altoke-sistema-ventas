const express = require('express');
const enrutador = express.Router();
const controladorCategorias = require('../controladores/categoria.controlador.js');
const {verificarToken} = require('../intermediarios/autenticacion.intermediario');
const {verificarRol} = require('../intermediarios/rol.intermediario');

enrutador.use(verificarToken, verificarRol(['Administrador', 'Cajero']));

enrutador.get('/', controladorCategorias.listar);
enrutador.get('/metricas', verificarRol(['Administrador']), controladorCategorias.obtenerMetricas);
enrutador.get('/:id', controladorCategorias.obtener);

// Alta y modificación: exclusivo de Administrador
enrutador.post('/', verificarRol(['Administrador']), controladorCategorias.crear);
enrutador.put('/:id', verificarRol(['Administrador']), controladorCategorias.actualizar);

// Eliminación física (solo sin productos registrados): exclusivo de Administrador
enrutador.delete('/:id', verificarRol(['Administrador']), controladorCategorias.eliminar);

module.exports = enrutador;
