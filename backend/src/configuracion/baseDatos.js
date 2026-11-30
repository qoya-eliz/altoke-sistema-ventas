const mysql = require('mysql2/promise');
const path = require('path');
const { DESFASE_HORARIO } = require('../utilidades/comunes/fechas.js');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

// Patrón Singleton: un solo grupo de conexiones MySQL.

class BaseDatos {
  constructor() {
    if (!BaseDatos.instancia) {
      this.reserva = mysql.createPool({
        host: process.env.BD_SERVIDOR || 'localhost',
        user: process.env.BD_USUARIO || 'root',
        password: process.env.BD_CLAVE || '',
        database: process.env.BD_NOMBRE || 'minimarket_altoke_db',
        port: parseInt(process.env.BD_PUERTO || '3306', 10),
        waitForConnections: true,
        connectionLimit: 15,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0,
        timezone: DESFASE_HORARIO,
      });
      // Las fechas automáticas de MySQL usan la hora de Lima.
      this.reserva.on('connection', (conexion) => {
        conexion.query('SET time_zone = ?', [DESFASE_HORARIO]);
      });
      BaseDatos.instancia = this;
    }
    return BaseDatos.instancia;
  }

  obtenerReserva() {
    return this.reserva;
  }

  async consultar(sql, parametros) {
    const [filas] = await this.reserva.query(sql, parametros);
    return filas;
  }

  async ejecutar(sql, parametros) {
    const [resultado] = await this.reserva.execute(sql, parametros);
    return resultado;
  }

  async obtenerConexion() {
    return await this.reserva.getConnection();
  }
}

const instanciaBaseDatos = new BaseDatos();
module.exports = instanciaBaseDatos;
