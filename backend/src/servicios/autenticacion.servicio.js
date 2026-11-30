const { obtenerClaveJwt } = require('../configuracion/autenticacion.js');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const repositorioUsuarios = require('../repositorios/usuario.repositorio.js');
const v = require('../utilidades/validaciones.js');
const { LIMITES, MENSAJES, longitudBytes } = require('../utilidades/comunes/catalogo-validaciones.js');

const intentosFallidos = new Map();
const MAXIMO_INTENTOS = 3;
const DURACION_BLOQUEO_MS = 2 * 60 * 1000;

function errorBloqueo(hasta_ms) {
  return Object.assign(new Error('Demasiados intentos fallidos. Intente nuevamente en dos minutos.'), {
    estadoHttp: 429,
    codigo: 'ACCESO_BLOQUEADO',
    segundosEspera: Math.max(1, Math.ceil((hasta_ms - Date.now()) / 1000)),
  });
}

function verificarBloqueo(clave) {
  const intento = intentosFallidos.get(clave);
  if (intento?.bloqueadoHasta > Date.now()) throw errorBloqueo(intento.bloqueadoHasta);
  if (intento?.bloqueadoHasta) intentosFallidos.delete(clave);
}

function rechazarCredenciales(clave) {
  const intentoPrevio = intentosFallidos.get(clave);
  const fallos = (intentoPrevio?.fallos || 0) + 1;
  const bloqueadoHasta = fallos >= MAXIMO_INTENTOS ? Date.now() + DURACION_BLOQUEO_MS : 0;
  intentosFallidos.set(clave, { fallos, bloqueadoHasta, actualizadoEn: Date.now() });
  if (bloqueadoHasta) throw errorBloqueo(bloqueadoHasta);
  throw Object.assign(new Error(MENSAJES.credencialesInvalidas), { estadoHttp: 401 });
}

class ServicioAutenticacion {
  async iniciarSesion(nom_usuario, contrasena) {
    if (
      typeof nom_usuario !== 'string' ||
      !nom_usuario.trim() ||
      typeof contrasena !== 'string' ||
      !contrasena
    ) {
      throw v.fallo(MENSAJES.iniciarSesion, 400);
    }
    if (nom_usuario.trim().length > LIMITES.nom_usuario) {
      throw v.fallo(MENSAJES.longitudMaxima('El usuario', LIMITES.nom_usuario), 400, 'nom_usuario');
    }
    if (longitudBytes(contrasena) > LIMITES.contrasena_bytes) {
      throw v.fallo(MENSAJES.contrasenaBytes, 400, 'contrasena');
    }

    // Normaliza las variantes de una misma cuenta. El identificador evita eludir el
    // bloqueo cambiando mayúsculas o tildes en un nombre de acceso existente.
    const nombreUsuario = nom_usuario.trim();
    const usuario = await repositorioUsuarios.buscarPorUsuario(nombreUsuario);
    const clave = usuario ? `user:${usuario.id_usuario}` : `unknown:${nombreUsuario.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()}`;
    // Descarta contadores abandonados para no acumular nombres inexistentes.
    const ahora = Date.now();
    for (const [claveGuardada, intento] of intentosFallidos) {
      if (ahora - intento.actualizadoEn > 30 * 60 * 1000) intentosFallidos.delete(claveGuardada);
    }
    verificarBloqueo(clave);
    if (!usuario) rechazarCredenciales(clave);

    const claveCorrecta = await bcrypt.compare(contrasena, usuario.password_hash);
    // Otra solicitud pudo completar el tercer fallo mientras se comparaba el hash.
    verificarBloqueo(clave);
    if (!claveCorrecta) rechazarCredenciales(clave);

    if (!usuario.estado) {
      const error = new Error(
        'Su usuario se encuentra inhabilitado. Contacte al Administrador.',
      );
      error.estadoHttp = 403;
      throw error;
    }

    intentosFallidos.delete(clave);

    const secreto = obtenerClaveJwt();
    const duracion = process.env.JWT_DURACION || '8h';

    const token = jwt.sign(
      {
        id_usuario: usuario.id_usuario,
        id_rol: usuario.id_rol,
        rol: usuario.rol,
        nom_usuario: usuario.nom_usuario,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
      },
      secreto,
      { expiresIn: duracion },
    );

    return {
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        id_rol: usuario.id_rol,
        rol: usuario.rol,
        nom_usuario: usuario.nom_usuario,
        nombres: usuario.nombres,
        apellidos: usuario.apellidos,
        numero_documento: usuario.numero_documento,
        tipo_documento: usuario.tipo_documento,
      },
    };
  }
}

module.exports = new ServicioAutenticacion();
