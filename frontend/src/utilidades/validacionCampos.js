// Reglas de campos del frontend. Límites y textos provienen de utilidades/comunes/catalogo-validaciones.js
// (mismo catálogo que usa el backend).
import {
  LIMITES,
  reglaDocumento,
  errorNombreCliente,
  errorNombreProducto,
  errorNombreCategoria,
  PATRON_NOMBRE_PRODUCTO,
  PATRON_NOMBRE_CATEGORIA,
  PATRON_BUSQUEDA,
  ETIQUETAS_CAMPOS,
  MENSAJES,
  REGLAS_CONTRASENA,
  longitudBytes,
  errorContrasena,
  errorRuc,
  errorEan13,
  digitoVerificadorRuc,
  hoyEnLima,
  errorFecha as errorFechaSimple,
} from './comunes/catalogo-validaciones.js';

export { hoyEnLima, errorRuc, digitoVerificadorRuc };

export function normalizarNombre(valor) {
  return String(valor ?? '').normalize('NFC').trim().replace(/ {2,}/g, ' ');
}

function errorFecha(valor, regla) {
  if (!valor) return '';
  const invalido = errorFechaSimple(valor, hoyEnLima());
  if (invalido) return invalido;
  if ((regla.min && valor < regla.min) || (regla.max && valor > regla.max)) return MENSAJES.rangoFechas;
  return '';
}

// Regla del tipo de documento por abreviatura (DNI, CE o RUC); null si no existe (sin valor por defecto).
export function reglaPorTipo(tipo) {
  const regla = reglaDocumento(tipo);
  return regla
    ? { nombre: regla.tipo, min: regla.min, max: regla.max, patron: regla.patron, ejemplo: regla.ejemploDocumento }
    : null;
}

// Abreviatura del tipo elegido en un formulario, o '' si no está en el catálogo.
export function abreviaturaDocumento(tiposDocumento, id) {
  return tiposDocumento.find((t) => String(t.id_tipo_documento) === String(id))?.abreviatura || '';
}

function mensajeDocumento(nombreCampo) {
  return reglaDocumento(nombreCampo)?.mensaje || MENSAJES.tipoDocumentoInvalido;
}

// La regla de 72 bytes no se lista; su error sí aparece si se excede.
export const requisitosContrasena = REGLAS_CONTRASENA
  .filter(({ etiqueta }) => !etiqueta.startsWith('Máximo'))
  .map(({ etiqueta, prueba }) => [etiqueta, prueba]);

export function reglaCampo(nombreCampo = '', props = {}) {
  const etiqueta = ETIQUETAS_CAMPOS[nombreCampo] || 'Este campo';
  const base = { etiqueta, campo: nombreCampo, mensajeObligatorio: props.mensajeObligatorio };
  if (['desde', 'hasta'].includes(nombreCampo)) {
    const hoyActual = hoyEnLima();
    return {
      ...base,
      clase: 'fecha',
      min: props.min || '0001-01-01',
      max: props.max && props.max < hoyActual ? props.max : hoyActual,
    };
  }
  if (nombreCampo === 'codigo_barras') {
    return { ...base, clase: 'codigo_barras', max: LIMITES.codigo_barras };
  }
  if (nombreCampo === 'numero_documento' || nombreCampo === 'numeroBuscado') {
    const regla = reglaPorTipo(props.tipoDocumentoElegido);
    return regla ? { ...base, clase: 'documento', ...regla } : { ...base, clase: 'tipo_desconocido' };
  }
  if (nombreCampo === 'nombre_razon_social') {
    const regla = reglaDocumento(props.tipoDocumentoElegido);
    return regla
      ? { ...base, clase: 'nombre_cliente', etiqueta: regla.etiquetaCampoNombre, max: regla.maximoNombre, regla }
      : { ...base, clase: 'tipo_desconocido' };
  }
  if (['nombres', 'apellidos'].includes(nombreCampo)) {
    return { ...base, clase: 'nombre_persona', max: LIMITES[nombreCampo] };
  }
  // Producto y categoría comparten el campo "nombre"; se distinguen con tipoNombre.
  if (nombreCampo === 'nombre' && props.tipoNombre === 'producto') {
    return { ...base, clase: 'nombre_producto', etiqueta: 'El nombre del producto', max: LIMITES.nombre_producto };
  }
  if (nombreCampo === 'nombre' && props.tipoNombre === 'categoria') {
    return { ...base, clase: 'nombre_categoria', etiqueta: 'El nombre de la categoría', max: LIMITES.nombre_categoria };
  }
  // Buscadores con texto restringido (Clientes e Historial de ventas).
  if (nombreCampo === 'busqueda' && props.tipoNombre === 'busqueda') {
    return { ...base, clase: 'busqueda_segura', etiqueta: 'La búsqueda', max: LIMITES.busqueda };
  }
  if (nombreCampo === 'contrasena' && props.autoComplete === 'new-password') {
    return { ...base, clase: 'contrasena' };
  }
  if (['stock', 'stock_minimo', 'cantidad'].includes(nombreCampo)) {
    return {
      ...base,
      clase: 'entero',
      min: Number(props.min ?? (nombreCampo === 'cantidad' ? 1 : 0)),
      max: nombreCampo === 'stock' ? LIMITES.stock_maximo : props.max ?? LIMITES.entero_maximo,
    };
  }
  if (['precio_venta', 'montoRecibido', 'monto_recibido'].includes(nombreCampo)) {
    return { ...base, clase: 'importe', min: nombreCampo === 'precio_venta' ? 0.01 : 0, max: LIMITES.importe_maximo };
  }
  const limites = {
    nombre: LIMITES.nombre_producto,
    descripcion: LIMITES.descripcion,
    cod_producto: LIMITES.cod_producto,
    nom_usuario: LIMITES.nom_usuario,
    busqueda: LIMITES.busqueda,
    consultaProducto: LIMITES.busqueda,
  };
  return {
    ...base,
    clase: 'texto',
    max: props.maxLength ?? limites[nombreCampo],
    // Contraseña de inicio de sesión: solo se limita el tamaño que admite bcrypt.
    bytes: nombreCampo === 'contrasena' ? LIMITES.contrasena_bytes : undefined,
  };
}

export function errorEntrada(valor, regla) {
  if (regla.clase === 'fecha') return errorFecha(valor, regla);
  if (regla.clase === 'tipo_desconocido') return valor === '' ? '' : MENSAJES.tipoDocumentoInvalido;
  if (regla.clase === 'nombre_cliente') {
    if (valor !== '' && !regla.regla.patronNombre.test(valor)) {
      return regla.regla.tipoNombre === 'empresa'
        ? MENSAJES.razonSocial(regla.etiqueta)
        : MENSAJES.nombrePersona(regla.etiqueta);
    }
    if (valor.length > regla.max) return MENSAJES.longitudMaxima(regla.etiqueta, regla.max);
  }
  if (regla.clase === 'nombre_persona' && !/^[\p{L}\p{M} '’-]*$/u.test(valor)) {
    return MENSAJES.nombrePersona(regla.etiqueta);
  }

  if (regla.clase === 'nombre_producto' && valor !== '' && !PATRON_NOMBRE_PRODUCTO.test(valor)) {
    return MENSAJES.nombreProductoCaracteres;
  }
  if (regla.clase === 'nombre_categoria' && valor !== '' && !PATRON_NOMBRE_CATEGORIA.test(valor)) {
    return MENSAJES.nombreCategoriaCaracteres;
  }

  if (regla.clase === 'busqueda_segura' && valor !== '' && !PATRON_BUSQUEDA.test(valor)) {
    return MENSAJES.busquedaCaracteres;
  }

  if (regla.clase === 'codigo_barras' && (!/^\d*$/.test(valor) || valor.length > regla.max)) {
    return MENSAJES.codigoBarrasDigitos;
  }

  if (regla.clase === 'documento') {
    if (!regla.patron.test(valor)) return mensajeDocumento(regla.nombre);
    if (regla.nombre === 'RUC') {
      if (
        (valor.length === 1 && !/^[12]$/.test(valor)) ||
        (valor.length >= 2 && !/^(10|15|17|20)/.test(valor))
      ) {
        return MENSAJES.rucPrefijo;
      }
      if (valor.length === 11) return errorRuc(valor);
    }
    if (valor.length > regla.max) return mensajeDocumento(regla.nombre);
  }
  if (regla.clase === 'entero' && valor !== '') {
    if (!/^\d+$/.test(valor)) return MENSAJES.entero(regla.etiqueta, regla.min);
    if (Number(valor) > Number(regla.max)) return MENSAJES.fueraDeRango(regla.etiqueta);
  }
  if (regla.clase === 'importe' && valor !== '') {
    if (!/^\d*(?:\.\d{0,2})?$/.test(valor)) return MENSAJES.importeDecimales(regla.etiqueta);
    if (Number(valor) > regla.max) return MENSAJES.fueraDeRango(regla.etiqueta);
  }
  if (['texto', 'nombre_persona', 'nombre_producto', 'nombre_categoria', 'busqueda_segura'].includes(regla.clase) && regla.max && valor.length > regla.max) {
    return MENSAJES.longitudMaxima(regla.etiqueta, regla.max);
  }
  if (
    (regla.clase === 'contrasena' || regla.bytes) &&
    longitudBytes(valor) > LIMITES.contrasena_bytes
  ) {
    return MENSAJES.contrasenaBytes;
  }
  return '';
}

export function errorValor(valor, regla, obligatorio = false) {
  const texto = String(valor ?? '');
  if (regla.clase === 'tipo_desconocido') return MENSAJES.tipoDocumentoInvalido;
  if (obligatorio && !texto.trim()) {
    return regla.mensajeObligatorio || MENSAJES.obligatorio(regla.etiqueta);
  }
  if (!texto) {
    return '';
  }
  if (regla.clase === 'fecha') return errorFecha(texto, regla);
  if (regla.clase === 'importe' && !/^\d+(?:\.\d{1,2})?$/.test(texto)) {
    return MENSAJES.importeDecimales(regla.etiqueta);
  }
  const invalido = errorEntrada(texto, regla);
  if (invalido) {
    return invalido;
  }
  if (regla.clase === 'nombre_persona' && !/\p{L}/u.test(texto)) {
    return MENSAJES.nombrePersona(regla.etiqueta);
  }
  if (regla.clase === 'nombre_producto') return errorNombreProducto(texto);
  if (regla.clase === 'nombre_categoria') return errorNombreCategoria(texto);
  if (regla.clase === 'nombre_cliente') return errorNombreCliente(regla.regla, texto);
  if (regla.clase === 'codigo_barras') return errorEan13(texto);
  if (regla.clase === 'documento' && texto.length < regla.min) {
    return mensajeDocumento(regla.nombre);
  }
  if (['entero', 'importe'].includes(regla.clase)) {
    if (!Number.isFinite(Number(texto)) || texto === '.') {
      return regla.clase === 'importe' ? MENSAJES.importeDecimales(regla.etiqueta) : MENSAJES.entero(regla.etiqueta, regla.min);
    }
    if (Number(texto) < regla.min) {
      return regla.clase === 'importe' && regla.min > 0
        ? MENSAJES.importePositivo(regla.etiqueta)
        : regla.clase === 'importe'
          ? MENSAJES.fueraDeRango(regla.etiqueta)
          : MENSAJES.entero(regla.etiqueta, regla.min);
    }
  }
  if (regla.clase === 'contrasena') return errorContrasena(texto);
  return '';
}

// El servidor envía { message, field }; clienteHttp registra la pareja aquí para que
// los formularios asocien el mensaje con el campo correcto.
const camposServidor = new Map();
export function registrarCampoServidor(mensaje, campo) {
  if (!mensaje || !campo) return;
  if (camposServidor.size >= 50) camposServidor.delete(camposServidor.keys().next().value);
  camposServidor.set(mensaje, campo);
}

export function campoServidor(mensaje = '') {
  if (camposServidor.has(mensaje)) return camposServidor.get(mensaje);
  // Respaldo para errores sin campo (por ejemplo, claves duplicadas de MySQL).
  if (/número de documento|\b(DNI|RUC)\b/.test(mensaje)) return 'numero_documento';
  return '';
}
