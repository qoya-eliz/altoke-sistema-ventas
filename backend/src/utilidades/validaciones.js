// Validaciones del servidor. Reglas y textos provienen de utilidades/comunes/catalogo-validaciones.js.
const catalogo = require('./comunes/catalogo-validaciones.js');

const { LIMITES, MENSAJES, digitoVerificadorRuc, errorRuc, errorFormatoDocumento } = catalogo;

function fallo(mensaje, estadoHttp = 400, campo) {
  return Object.assign(new Error(mensaje), { estadoHttp: estadoHttp, ...(campo ? { campo: campo } : {}) });
}

function texto(valor, etiqueta, max = 150, campo) {
  if (typeof valor !== 'string' || !valor.trim()) {
    throw fallo(MENSAJES.obligatorio(etiqueta), 400, campo);
  }
  const textoLimpio = valor.trim();
  if (textoLimpio.length > max) {
    throw fallo(MENSAJES.longitudMaxima(etiqueta, max), 400, campo);
  }
  return textoLimpio;
}

function nombrePersona(valor, etiqueta, max = 100, campo) {
  const textoLimpio = texto(valor, etiqueta, max, campo).normalize('NFC').replace(/ {2,}/g, ' ');
  if (!/^[\p{L}\p{M} '’-]+$/u.test(textoLimpio) || !/\p{L}/u.test(textoLimpio)) {
    throw fallo(MENSAJES.nombrePersona(etiqueta), 400, campo);
  }
  return textoLimpio;
}

// Regla del tipo de documento; un tipo desconocido se rechaza (no hay valor por defecto).
function reglaDocumentoObligatoria(tipo) {
  const regla = catalogo.reglaDocumento(tipo);
  if (!regla) throw fallo(MENSAJES.tipoDocumentoInvalido, 400, 'id_tipo_documento');
  return regla;
}

function nombreCliente(valor, tipoDocumentoElegido) {
  const regla = reglaDocumentoObligatoria(tipoDocumentoElegido);
  const textoLimpio = texto(valor, regla.etiquetaCampoNombre, regla.maximoNombre, 'nombre_razon_social')
    .normalize('NFC')
    .replace(/ {2,}/g, ' ');
  const error = catalogo.errorNombreCliente(regla, textoLimpio);
  if (error) throw fallo(error, 400, 'nombre_razon_social');
  return textoLimpio;
}

// Nombre de categoría: recorta, une espacios y valida caracteres.
function nombreCategoria(valor) {
  const textoLimpio = texto(valor, 'El nombre de la categoría', LIMITES.nombre_categoria, 'nombre')
    .normalize('NFC')
    .replace(/ {2,}/g, ' ');
  const error = catalogo.errorNombreCategoria(textoLimpio);
  if (error) throw fallo(error, 400, 'nombre');
  return textoLimpio;
}

// Término de búsqueda: texto permitido y hasta 150 caracteres.
function busquedaValida(valor) {
  if (valor === undefined || valor === null || valor === '') return '';
  if (typeof valor !== 'string') throw fallo(MENSAJES.busquedaCaracteres, 400, 'busqueda');
  const termino = valor.trim();
  if (termino.length > LIMITES.busqueda) {
    throw fallo(MENSAJES.longitudMaxima('La búsqueda', LIMITES.busqueda), 400, 'busqueda');
  }
  const error = catalogo.errorBusqueda(termino);
  if (error) throw fallo(error, 400, 'busqueda');
  return termino;
}

// Escapa % _ y \ para que el LIKE busque texto literal.
function escaparLike(valor) {
  return String(valor).replace(/[\\%_]/g, '\\$&');
}

// Descripción opcional: se recorta antes de medir (igual en productos y categorías).
function descripcionOpcional(valor) {
  if (valor == null) return '';
  if (typeof valor !== 'string') throw fallo(MENSAJES.longitudMaxima('La descripción', LIMITES.descripcion), 400, 'descripcion');
  const textoLimpio = valor.trim();
  if (textoLimpio.length > LIMITES.descripcion) {
    throw fallo(MENSAJES.longitudMaxima('La descripción', LIMITES.descripcion), 400, 'descripcion');
  }
  return textoLimpio;
}

function entero(valor, etiqueta, min = 0, campo) {
  if (
    !['string', 'number'].includes(typeof valor) ||
    !/^\d+$/.test(String(valor).trim())
  ) {
    throw fallo(MENSAJES.entero(etiqueta, min), 400, campo);
  }
  const n = Number(valor);
  if (Number.isSafeInteger(n) && n < min) {
    throw fallo(MENSAJES.entero(etiqueta, min), 400, campo);
  }
  if (!Number.isSafeInteger(n) || n > LIMITES.entero_maximo) {
    throw fallo(MENSAJES.fueraDeRango(etiqueta), 400, campo);
  }
  return n;
}

function importeValido(valor, etiqueta = 'El importe', permiteCero = true, campo) {
  if (
    !['string', 'number'].includes(typeof valor) ||
    !/^\d+(?:\.\d{1,2})?$/.test(String(valor).trim())
  ) {
    throw fallo(MENSAJES.importeDecimales(etiqueta), 400, campo);
  }
  const n = Number(valor);
  if (!Number.isFinite(n) || n > LIMITES.importe_maximo || n < 0) {
    throw fallo(MENSAJES.fueraDeRango(etiqueta), 400, campo);
  }
  if (!permiteCero && n === 0) {
    throw fallo(MENSAJES.importePositivo(etiqueta), 400, campo);
  }
  return Math.round(n * 100);
}

function activo(valor, valorRespaldo = true) {
  if (valor === undefined) {
    return Boolean(valorRespaldo);
  }
  if ([true, 1, '1', 'true'].includes(valor)) {
    return true;
  }
  if ([false, 0, '0', 'false'].includes(valor)) {
    return false;
  }
  throw fallo('El estado debe ser activo o inactivo.', 400, 'estado');
}

function contrasenaValida(valor) {
  const mensaje = catalogo.errorContrasena(valor);
  if (mensaje) throw fallo(mensaje, 400, 'contrasena');
  return valor;
}

function numeroDocumentoValido(tipo, valor) {
  reglaDocumentoObligatoria(tipo);
  const n = texto(valor, 'El número de documento', LIMITES.numero_documento, 'numero_documento');
  const error = errorFormatoDocumento(tipo, n);
  if (error) throw fallo(error, 400, 'numero_documento');
  return n;
}

function codigoBarras(valor) {
  const n = texto(valor, 'El código de barras', LIMITES.codigo_barras, 'codigo_barras');
  const error = catalogo.errorEan13(n);
  if (error) throw fallo(error, 400, 'codigo_barras');
  return n;
}

function validarFechas(filtros = {}) {
  const hoyActual = catalogo.hoyEnLima();
  for (const claveActual of ['desde', 'hasta']) {
    if (!filtros[claveActual]) continue;
    const error = catalogo.errorFecha(filtros[claveActual], hoyActual);
    if (error) throw fallo(error, 400, claveActual);
  }
  if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
    throw fallo(MENSAJES.rangoFechas, 400, 'desde');
  }
  return filtros;
}

module.exports = {
  digitoVerificadorRuc, errorRuc, fallo, reglaDocumentoObligatoria, texto, nombrePersona, nombreCliente, nombreCategoria, busquedaValida, escaparLike, descripcionOpcional,
  entero, importeValido, activo, contrasenaValida, codigoBarras, numeroDocumentoValido, validarFechas,
};
