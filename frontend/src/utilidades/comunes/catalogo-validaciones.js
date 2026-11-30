// Catálogo único de reglas y mensajes de validación.
// Fuente de texto: backend. Lo cargan el backend (require, Node >= 20.19) y el
// frontend (cada uno con su copia en utilidades/comunes). Sin dependencias.

// Cliente protegido para ventas sin identificación.
export const DOCUMENTO_GENERICO = '00000000';
export const CLIENTE_GENERICO = 'Cliente varios';

// Leyenda visible en todos los comprobantes.
export const LEYENDA_COMPROBANTE = 'Comprobante interno – sin validez tributaria (no emitido ante SUNAT)';

export const LIMITES = Object.freeze({
  nombres: 100,
  apellidos: 100,
  nombre_razon_social: 150,
  nombre_producto: 150,
  nombre_categoria: 100,
  descripcion: 255,
  cod_producto: 20,
  codigo_barras: 13,
  nom_usuario: 50,
  numero_documento: 20,
  busqueda: 150,
  contrasena_minimo: 8,
  contrasena_bytes: 72,
  importe_maximo: 99999999.99,
  entero_maximo: 2147483647,
  // Coincide con DEFAULT de productos.stock_minimo en altoke_bd.sql.
  stock_minimo_predeterminado: 5,
  stock_maximo: 99999,
});

// Etiquetas por campo (frontend); el backend pasa su propia etiqueta.
export const ETIQUETAS_CAMPOS = Object.freeze({
  nombres: 'Los nombres',
  apellidos: 'Los apellidos',
  numeroBuscado: 'El número de documento',
  nombre: 'El nombre',
  descripcion: 'La descripción',
  cod_producto: 'El código de producto',
  codigo_barras: 'El código de barras',
  nom_usuario: 'El usuario',
  contrasena: 'La contraseña',
  numero_documento: 'El número de documento',
  precio_venta: 'El precio de venta',
  stock: 'El stock',
  stock_minimo: 'El stock mínimo',
  cantidad: 'La cantidad',
  montoRecibido: 'El monto recibido',
  monto_recibido: 'El monto recibido',
});

function concordancia(etiqueta) {
  const plural = /^(Los|Las) /.test(etiqueta);
  const femenino = /^(La|Las) /.test(etiqueta);
  return {
    ser: plural ? 'son' : 'es',
    pue: plural ? 'pueden' : 'puede',
    adm: plural ? 'admiten' : 'admite',
    obl: `obligatori${femenino ? 'a' : 'o'}${plural ? 's' : ''}`,
  };
}

export const MENSAJES = Object.freeze({
  iniciarSesion: 'Por favor ingrese su usuario y contraseña.',
  credencialesInvalidas: 'Credenciales incorrectas. Verifique su usuario y contraseña.',
  dni: 'El DNI debe contener exactamente 8 dígitos numéricos.',
  ce: 'El Carné de Extranjería debe tener entre 9 y 12 caracteres alfanuméricos.',
  rucDigitos: 'El RUC debe contener exactamente 11 dígitos numéricos.',
  rucPrefijo: 'El RUC debe comenzar con 10, 15, 17 o 20.',
  rucVerificador: 'El dígito verificador del RUC no es correcto. Revise el número ingresado.',
  tipoDocumentoInvalido: 'Tipo de documento inválido.',
  contrasenaMinimo: `La contraseña debe tener un mínimo de ${LIMITES.contrasena_minimo} caracteres.`,
  contrasenaBytes: `La contraseña no puede superar ${LIMITES.contrasena_bytes} bytes.`,
  contrasenaCompleja:
    'La contraseña debe contener al menos una mayúscula, una minúscula, un dígito y un carácter especial.',
  fechaInvalida: 'Ingrese una fecha válida que exista en el calendario, con año de cuatro dígitos.',
  fechaFutura: 'No se permiten fechas futuras.',
  rangoFechas: 'La fecha inicial no puede ser posterior a la final.',
  codigoBarrasDigitos: 'El código de barras debe contener exactamente 13 dígitos numéricos.',
  codigoBarrasVerificador: 'El dígito verificador EAN-13 no es correcto. Revise el número ingresado.',
  codigoBarrasDuplicado: 'Ya existe un producto registrado con este código de barras.',
  codigoInternoAutomatico: 'El código interno se genera automáticamente y no puede enviarse.',
  productoInactivo: 'Producto inactivo.',
  nombreConVentas: 'No se puede cambiar el nombre de un producto con ventas registradas',
  nombreProductoCaracteres:
    'El nombre del producto solo admite letras, números, espacios, guion (-) y punto (.), y debe contener al menos una letra.',
  nombreCategoriaCaracteres:
    'El nombre de la categoría solo admite letras, números y espacios, y debe contener al menos una letra.',
  busquedaCaracteres:
    "La búsqueda solo admite letras, números, espacios y los signos . - ' ’ & , ( ).",
  nombreProductoRepetido: 'Ya existe otro producto con este nombre.',
  codigoProductoFijo: 'El código del producto no se puede modificar.',
  minimoSobreStock: (minimo, stock) => `El stock mínimo (${minimo}) no puede ser mayor que el stock actual (${stock})`,
  importeDecimales: (etiqueta) => `${etiqueta} debe ser un número con hasta dos decimales.`,
  importePositivo: (etiqueta) => `${etiqueta} debe ser mayor que 0.`,
  fueraDeRango: (etiqueta) => `${etiqueta} está fuera del rango permitido.`,
  entero: (etiqueta, min) => `${etiqueta} debe ser un número entero mayor o igual a ${min}.`,
  obligatorio: (etiqueta) => {
    const a = concordancia(etiqueta);
    return `${etiqueta} ${a.ser} ${a.obl} y no ${a.pue} contener solo espacios.`;
  },
  longitudMaxima: (etiqueta, max) => `${etiqueta} ${concordancia(etiqueta).adm} hasta ${max} caracteres.`,
  nombrePersona: (etiqueta) => {
    const a = concordancia(etiqueta);
    return `${etiqueta} solo ${a.adm} letras, espacios, apóstrofos y guiones; no ${a.adm} números.`;
  },
  letrasNombrePersona: (etiqueta) => `${etiqueta} debe contener letras.`,
  razonSocial: (etiqueta) =>
    `${etiqueta} solo ${concordancia(etiqueta).adm} letras, números, espacios y los signos . - ' ’ & , ( ).`,
  requiereLetra: (etiqueta) => `${etiqueta} debe contener al menos una letra.`,
});

// La ñ y las vocales con tilde cuentan como letras.
const MAYUSCULA = /[A-ZÁÉÍÓÚÜÑ]/;
const MINUSCULA = /[a-záéíóúüñ]/;
const SIMBOLO = /[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9\s]/;
// Une la letra y su tilde si llegan separadas.
const unir = (valor) => valor.normalize('NFC');

export const REGLAS_CONTRASENA = Object.freeze([
  { etiqueta: 'Al menos 8 caracteres', prueba: (v) => v.length >= LIMITES.contrasena_minimo },
  { etiqueta: 'Una letra mayúscula (incluye Ñ y tildes)', prueba: (v) => MAYUSCULA.test(unir(v)) },
  { etiqueta: 'Una letra minúscula (incluye ñ y tildes)', prueba: (v) => MINUSCULA.test(unir(v)) },
  { etiqueta: 'Un número', prueba: (v) => /[0-9]/.test(v) },
  { etiqueta: 'Un símbolo distinto de un espacio', prueba: (v) => SIMBOLO.test(unir(v)) },
  { etiqueta: 'Máximo 72 bytes', prueba: (v) => longitudBytes(v) <= LIMITES.contrasena_bytes },
]);

// Mensaje si el stock mínimo supera al stock actual, o ''.
export function errorStockMinimo(minimo, stock) {
  if (String(minimo ?? '') === '' || String(stock ?? '') === '') return '';
  return Number(minimo) > Number(stock) ? MENSAJES.minimoSobreStock(Number(minimo), Number(stock)) : '';
}

// Solo letras, números, espacios, guion y punto.
export const PATRON_NOMBRE_PRODUCTO = /^[\p{L}\p{M}\p{N} .-]+$/u;
// Solo letras, números y espacios.
export const PATRON_NOMBRE_CATEGORIA = /^[\p{L}\p{M}\p{N} ]+$/u;

// Mensaje si el nombre del producto no cumple, o ''.
export function errorNombreProducto(valor) {
  return PATRON_NOMBRE_PRODUCTO.test(valor) && /\p{L}/u.test(valor) ? '' : MENSAJES.nombreProductoCaracteres;
}

// Mensaje si el nombre de la categoría no cumple, o ''.
export function errorNombreCategoria(valor) {
  return PATRON_NOMBRE_CATEGORIA.test(valor) && /\p{L}/u.test(valor) ? '' : MENSAJES.nombreCategoriaCaracteres;
}

// Texto de búsqueda: letras, números, espacios y . - ' ’ & , ( ).
export const PATRON_BUSQUEDA = /^[\p{L}\p{M}\p{N} .\-'’&,()]+$/u;

// Mensaje si el término de búsqueda tiene caracteres no permitidos, o ''.
export function errorBusqueda(valor) {
  return valor === '' || PATRON_BUSQUEDA.test(valor) ? '' : MENSAJES.busquedaCaracteres;
}

export function longitudBytes(valor) {
  return new TextEncoder().encode(String(valor)).length;
}

// Devuelve el primer mensaje que incumple la contraseña, o '' si es válida.
export function errorContrasena(valor) {
  if (typeof valor !== 'string' || valor.length < LIMITES.contrasena_minimo) return MENSAJES.contrasenaMinimo;
  if (longitudBytes(valor) > LIMITES.contrasena_bytes) return MENSAJES.contrasenaBytes;
  const clave = unir(valor);
  if (!MAYUSCULA.test(clave) || !MINUSCULA.test(clave) || !/[0-9]/.test(clave) || !SIMBOLO.test(clave)) {
    return MENSAJES.contrasenaCompleja;
  }
  return '';
}

export function digitoVerificadorRuc(primerosDiez) {
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const sumaParcial = pesos.reduce((total, peso, posicion) => total + Number(primerosDiez[posicion]) * peso, 0);
  return String((11 - (sumaParcial % 11)) % 10);
}

export function errorRuc(valor) {
  if (!/^\d{11}$/.test(valor)) return MENSAJES.rucDigitos;
  if (!/^(10|15|17|20)/.test(valor)) return MENSAJES.rucPrefijo;
  if (valor[10] !== digitoVerificadorRuc(valor.slice(0, 10))) return MENSAJES.rucVerificador;
  return '';
}

// Una regla completa por tipo de documento (documento + nombre del cliente).
// No existe valor por defecto: un tipo que no esté aquí es inválido.
const NOMBRE_PERSONA = /^[\p{L}\p{M} '\u2019-]+$/u;
export const REGLAS_DOCUMENTO = Object.freeze({
  DNI: Object.freeze({
    tipo: 'DNI', min: 8, max: 8, patron: /^\d*$/, mensaje: MENSAJES.dni,
    ejemploDocumento: '71234567',
    etiquetaNombre: 'Nombres y apellidos', etiquetaCampoNombre: 'Los nombres y apellidos',
    tipoNombre: 'persona', maximoNombre: 150, patronNombre: NOMBRE_PERSONA,
    marcadorNombre: 'Ej. Elsa Chuquiruna Aguilar',
  }),
  CE: Object.freeze({
    tipo: 'CE', min: 9, max: 12, patron: /^[A-Za-z0-9]*$/, mensaje: MENSAJES.ce,
    ejemploDocumento: '001234567',
    etiquetaNombre: 'Nombres y apellidos', etiquetaCampoNombre: 'Los nombres y apellidos',
    tipoNombre: 'persona', maximoNombre: 150, patronNombre: NOMBRE_PERSONA,
    marcadorNombre: 'Ej. Elsa Chuquiruna Aguilar',
  }),
  RUC: Object.freeze({
    tipo: 'RUC', min: 11, max: 11, patron: /^\d*$/, mensaje: MENSAJES.rucDigitos,
    ejemploDocumento: '20123456786',
    etiquetaNombre: 'Razón social', etiquetaCampoNombre: 'La razón social',
    tipoNombre: 'empresa', maximoNombre: 150, patronNombre: /^[\p{L}\p{M}\p{N} &.,\-'\u2019()]+$/u,
    marcadorNombre: 'Ej. Comercial Andina S.A.C.',
  }),
});

export function reglaDocumento(tipo) {
  return Object.hasOwn(REGLAS_DOCUMENTO, tipo) ? REGLAS_DOCUMENTO[tipo] : null;
}

// Mensaje del formato de documento completo, o '' si es válido.
export function errorFormatoDocumento(tipo, valor) {
  const regla = reglaDocumento(tipo);
  if (!regla) return MENSAJES.tipoDocumentoInvalido;
  if (tipo === 'RUC') return errorRuc(valor);
  const esValido = regla.patron.test(valor) && valor.length >= regla.min && valor.length <= regla.max;
  return esValido ? '' : regla.mensaje;
}

// Mensaje del nombre del cliente según su regla, o ''.
export function errorNombreCliente(regla, valor) {
  if (!regla.patronNombre.test(valor)) {
    return regla.tipoNombre === 'empresa'
      ? MENSAJES.razonSocial(regla.etiquetaCampoNombre)
      : MENSAJES.nombrePersona(regla.etiquetaCampoNombre);
  }
  if (!/\p{L}/u.test(valor)) {
    return regla.tipoNombre === 'empresa'
      ? MENSAJES.requiereLetra(regla.etiquetaCampoNombre)
      : MENSAJES.nombrePersona(regla.etiquetaCampoNombre);
  }
  return '';
}

// EAN-13: dígito verificador a partir de los 12 primeros dígitos.
export function digitoVerificadorEan13(primeros12) {
  let sumaParcial = 0;
  for (let i = 0; i < 12; i++) sumaParcial += Number(primeros12[i]) * (i % 2 ? 3 : 1);
  return String((10 - (sumaParcial % 10)) % 10);
}

export function errorEan13(valor) {
  if (!/^\d{13}$/.test(valor)) return MENSAJES.codigoBarrasDigitos;
  if (valor[12] !== digitoVerificadorEan13(valor.slice(0, 12))) return MENSAJES.codigoBarrasVerificador;
  return '';
}

export function formatearCodigoInterno(n) {
  return `ALT-${String(n).padStart(4, '0')}`;
}

export function hoyEnLima() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Lima', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const parte = (nombreCampo) => partes.find((valor) => valor.type === nombreCampo).value;
  return `${parte('year')}-${parte('month')}-${parte('day')}`;
}

export function esFechaValida(valor) {
  return (
    typeof valor === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(valor) &&
    !Number.isNaN(Date.parse(valor)) &&
    valor >= '0001-01-01' &&
    new Date(valor).toISOString().slice(0, 10) === valor
  );
}

// Mensaje de una fecha suelta (formato y futuro), o ''.
export function errorFecha(valor, hoyActual = hoyEnLima()) {
  if (!esFechaValida(valor)) return MENSAJES.fechaInvalida;
  if (valor > hoyActual) return MENSAJES.fechaFutura;
  return '';
}
