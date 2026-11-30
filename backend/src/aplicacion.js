const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const rutas = require('./rutas/index.js');
const manejadorErrores = require('./intermediarios/errores.intermediario.js');

const aplicacion = express();

// Configuración de Middlewares globales
aplicacion.use(
  cors({
    // Orígenes permitidos: los de CORS_ORIGENES o cualquier puerto local.
    origin: process.env.CORS_ORIGENES
      ? process.env.CORS_ORIGENES.split(',').map((origen) => origen.trim())
      : /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Idempotency-Key'],
  }),
);

aplicacion.use(express.json());
aplicacion.use(express.urlencoded({ extended: true }));
aplicacion.use(morgan('dev'));

// Rutas de la API REST
aplicacion.use('/api', rutas);

// En producción el mismo servidor entrega la interfaz compilada.
const rutaInterfaz = process.env.RUTA_INTERFAZ || path.join(__dirname, '../../frontend/dist');
const paginaInicial = path.join(rutaInterfaz, 'index.html');
if (fs.existsSync(paginaInicial)) {
  aplicacion.use(express.static(rutaInterfaz));
  // Las rutas de React devuelven index.html; /api sigue siendo del servidor.
  aplicacion.get('*', (req, res, next) =>
    (req.path.startsWith('/api') ? next() : res.sendFile(paginaInicial)));
}

// Rutas inexistentes y manejo centralizado de errores
aplicacion.use(require('./intermediarios/noEncontrado.intermediario'));
aplicacion.use(manejadorErrores);

module.exports = aplicacion;
