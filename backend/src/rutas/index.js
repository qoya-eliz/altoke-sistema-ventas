const express = require('express');
const enrutador = express.Router();

const rutasAutenticacion = require('./autenticacion.rutas.js');
const rutasCatalogos = require('./catalogo.rutas.js');
const rutasUsuarios = require('./usuario.rutas.js');
const rutasClientes = require('./cliente.rutas.js');
const rutasProductos = require('./producto.rutas.js');
const rutasCategorias = require('./categoria.rutas.js');
const rutasVentas = require('./venta.rutas.js');
const rutasReportes = require('./reporte.rutas.js');

enrutador.use('/autenticacion', rutasAutenticacion);
enrutador.use('/catalogos', rutasCatalogos);
enrutador.use('/usuarios', rutasUsuarios);
enrutador.use('/clientes', rutasClientes);
enrutador.use('/productos', rutasProductos);
enrutador.use('/categorias', rutasCategorias);
enrutador.use('/ventas', rutasVentas);
enrutador.use('/reportes', rutasReportes);

// Estado del servicio
enrutador.get('/estado', (req, res) => {
  res.status(200).json({
    estado: 'OK',
    sistema: 'ALTOKE POS API REST',
    version: '1.1.0-2026',
    fecha_hora: new Date().toISOString(),
  });
});

module.exports = enrutador;
