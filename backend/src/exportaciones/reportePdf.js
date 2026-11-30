const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const negocio = require('../configuracion/negocio.js');
const {
  COLORES_REPORTE, TEXTO_REPORTE, BORDE_NEUTRO, GRANATE, FRANJA_FILTROS, LEYENDA_COLORES,
} = require('../utilidades/comunes/colores.js');
const { formatearFecha, formatearFechaHora, formatearHora } = require('../utilidades/comunes/fechas.js');
const {
  formatearImporte, formatearSoles, formatearDuracion, formatearPorcentaje,
} = require('../utilidades/comunes/formatos.js');

// Genera el PDF de cualquier reporte a partir de la estructura que arma reporte.service.js.
// Formato: encabezado, título, franja de filtros, cuatro cuadros, leyenda, detalle y Resultado.

const COLORES = {
  texto: TEXTO_REPORTE,
  borde: BORDE_NEUTRO,
  blanco: '#FFFFFF',
};

const HOJA = { size: 'A4', layout: 'landscape', margin: 0 };
const PAGINA = { izquierda: 40, ancho: 762, superior: 28, limite: 558 };
const SEPARACION = 10;
const ANCHO_CUADRO = (PAGINA.ancho - SEPARACION * 3) / 4;
const ALTO_FILA = 15;
const ANCHO_BARRA = 3;
const GROSOR_TABLA = 0.4;
const GROSOR_CUADRO = 0.8;
// Recuadro del logo: 16 mm.
const LADO_LOGO = (16 / 25.4) * 72;
const RUTA_LOGO = path.join(__dirname, '../recursos/logo.png');

function formatear(valor, tipo) {
  if (valor === null || valor === undefined || valor === '') {
    return '—';
  }
  switch (tipo) {
    case 'moneda':
      return formatearSoles(valor);
    case 'importe':
      return formatearImporte(valor);
    case 'entero':
      return String(Math.round(Number(valor)));
    case 'decimal2':
      return Number(valor).toFixed(2);
    case 'porcentaje':
      return formatearPorcentaje(valor);
    case 'duracion':
      return formatearDuracion(valor);
    case 'fecha':
      return formatearFecha(valor);
    case 'hora':
      return formatearHora(valor);
    case 'fechaHora':
      return formatearFechaHora(valor);
    default:
      return String(valor);
  }
}

const esNumerico = (tipo) =>
  ['moneda', 'importe', 'entero', 'decimal2', 'porcentaje', 'duracion'].includes(tipo);

// Texto de una sola línea, recortado si no cabe.
function linea(documentoPdf, texto, x, y, ancho, opciones = {}) {
  const { fuente = 'Helvetica', tamano = 8, color = COLORES.texto, align = 'left' } = opciones;
  documentoPdf.font(fuente).fontSize(tamano).fillColor(color)
    .text(String(texto), x, y, { width: ancho, height: tamano + 2, ellipsis: true, align });
}

const subtitulo = (documentoPdf, texto, y) =>
  linea(documentoPdf, texto, PAGINA.izquierda, y, 300, { fuente: 'Helvetica-Bold', tamano: 9.5 });

function generarReportePdf(reporte, usuario) {
  return new Promise((resolver, rechazar) => {
    const documentoPdf = new PDFDocument({ ...HOJA, bufferPages: true, autoFirstPage: false });
    const partes = [];
    documentoPdf.on('data', (parte) => partes.push(parte));
    documentoPdf.on('end', () => resolver(Buffer.concat(partes)));
    documentoPdf.on('error', rechazar);

    const emitido = new Date();
    // Cada sección (cada indicador) empieza en una hoja nueva.
    reporte.secciones.forEach((seccion) => {
      documentoPdf.addPage(HOJA);
      dibujarSeccion(documentoPdf, reporte, seccion, usuario, emitido);
    });

    dibujarPies(documentoPdf);
    documentoPdf.end();
  });
}

function dibujarSeccion(documentoPdf, reporte, seccion, usuario, emitido) {
  let y = dibujarEncabezado(documentoPdf, usuario, emitido);
  const titulo = (seccion.titulo || reporte.titulo).toUpperCase();
  linea(documentoPdf, titulo, PAGINA.izquierda, y, PAGINA.ancho, {
    fuente: 'Helvetica-Bold', tamano: 14, align: 'center',
  });
  y += 21;

  if (seccion.franja) y = dibujarFranja(documentoPdf, seccion.franja, y);

  // Pregunta, forma de leer el resultado, fórmula, filtros y avisos.
  [
    [seccion.pregunta, 'Helvetica-Bold', 9, COLORES.texto],
    [seccion.lectura, 'Helvetica', 8, COLORES.texto],
    [seccion.formula, 'Helvetica', 6.5, COLORES.texto],
    [seccion.subtitulo, 'Helvetica', 7.5, COLORES.texto],
    [seccion.nota, 'Helvetica', 7.5, COLORES.texto],
    [seccion.mensaje, 'Helvetica-Oblique', 9, COLORES.texto],
  ].filter(([texto]) => texto).forEach(([texto, fuente, tamano, color]) => {
    documentoPdf.font(fuente).fontSize(tamano).fillColor(color)
      .text(texto, PAGINA.izquierda, y, { width: PAGINA.ancho });
    y = documentoPdf.y + 1;
  });

  if (seccion.resumen?.length) {
    y = dibujarCuadros(documentoPdf, seccion.resumen, y + 3);
    linea(documentoPdf, LEYENDA_COLORES, PAGINA.izquierda, y, PAGINA.ancho, { tamano: 7 });
    y += 11;
  }

  const saltar = () => {
    documentoPdf.addPage(HOJA);
    return PAGINA.superior;
  };

  (seccion.tablas || []).filter((t) => t.filas.length).forEach((tabla) => {
    if (y + 60 > PAGINA.limite) y = saltar();
    subtitulo(documentoPdf, tabla.titulo || 'Detalle', y);
    y = dibujarTabla(documentoPdf, tabla, y + 13, saltar) + 6;
  });

  const resultado = seccion.resultado
    || (seccion.resumen?.length ? { tituloValor: 'Valor', filas: seccion.resumen } : null);
  if (resultado) {
    // La tabla Resultado no se parte entre dos hojas.
    if (y + 13 + ALTO_FILA * (resultado.filas.length + 1) > PAGINA.limite) y = saltar();
    subtitulo(documentoPdf, 'Resultado', y);
    dibujarResultado(documentoPdf, resultado, y + 13);
  }
}

function dibujarEncabezado(documentoPdf, usuario, emitido) {
  const x = PAGINA.izquierda;
  const y = PAGINA.superior;
  documentoPdf.lineWidth(GROSOR_CUADRO).rect(x, y, LADO_LOGO, LADO_LOGO).stroke(GRANATE);
  if (fs.existsSync(RUTA_LOGO)) {
    documentoPdf.image(RUTA_LOGO, x + 2, y + 2, {
      fit: [LADO_LOGO - 4, LADO_LOGO - 4], align: 'center', valign: 'center',
    });
  } else {
    linea(documentoPdf, 'LOGO', x, y + 19, LADO_LOGO, { align: 'center' });
  }
  const texto = x + LADO_LOGO + 12;
  linea(documentoPdf, negocio.nombre, texto, y + 6, 360, { fuente: 'Helvetica-Bold', tamano: 12 });
  linea(documentoPdf, `RUC ${negocio.ruc}`, texto, y + 22, 360);
  linea(documentoPdf, negocio.direccion, texto, y + 33, 360);

  const derecha = { align: 'right' };
  const nombre = usuario?.nombre_completo || usuario?.nom_usuario || '—';
  const rol = usuario?.rol ? ` (${usuario.rol})` : '';
  linea(documentoPdf, `Emitido: ${formatearFechaHora(emitido)}`, x + 420, y + 9, PAGINA.ancho - 420, derecha);
  linea(documentoPdf, `Usuario: ${nombre}${rol}`, x + 420, y + 22, PAGINA.ancho - 420, derecha);
  linea(documentoPdf, 'Caja: CAJA 01 – Principal', x + 420, y + 35, PAGINA.ancho - 420, derecha);

  documentoPdf.moveTo(x, y + 51).lineTo(x + PAGINA.ancho, y + 51).lineWidth(1.5).stroke(GRANATE);
  return y + 59;
}

// Franja de filtros alineada a las columnas de los cuatro cuadros.
function dibujarFranja(documentoPdf, franja, y) {
  const alto = 29;
  const paso = ANCHO_CUADRO + SEPARACION;
  documentoPdf.lineWidth(GROSOR_CUADRO).rect(PAGINA.izquierda, y, PAGINA.ancho, alto)
    .fillAndStroke(FRANJA_FILTROS.fondo, FRANJA_FILTROS.borde);
  [
    ['DESDE', franja.desde, 0, 1],
    ['HASTA', franja.hasta, 1, 1],
    ['CRITERIO DEL PERIODO', franja.criterio, 2, 2],
  ].forEach(([etiqueta, valor, columna, ocupa]) => {
    const x = PAGINA.izquierda + columna * paso;
    if (columna) {
      documentoPdf.moveTo(x - SEPARACION / 2, y).lineTo(x - SEPARACION / 2, y + alto)
        .lineWidth(GROSOR_CUADRO).stroke(FRANJA_FILTROS.borde);
    }
    const ancho = ocupa * paso - SEPARACION - 16;
    linea(documentoPdf, etiqueta, x + 8, y + 4, ancho, { tamano: 7 });
    linea(documentoPdf, valor, x + 8, y + 15, ancho, { fuente: 'Helvetica-Bold', tamano: 9 });
  });
  return y + alto + 5;
}

function dibujarCuadros(documentoPdf, resumen, y) {
  const alto = 43;
  const ancho = ANCHO_CUADRO - 16;
  resumen.forEach((cuadro, indice) => {
    const x = PAGINA.izquierda + indice * (ANCHO_CUADRO + SEPARACION);
    const color = COLORES_REPORTE[cuadro.marca];
    documentoPdf.lineWidth(GROSOR_CUADRO).rect(x, y, ANCHO_CUADRO, alto).fillAndStroke(color.fondo, COLORES.borde);
    documentoPdf.rect(x, y, ANCHO_BARRA, alto).fill(color.borde);
    linea(documentoPdf, cuadro.etiqueta.toUpperCase(), x + 8, y + 5, ancho, {
      fuente: 'Helvetica-Bold', tamano: 7,
    });
    // Los textos largos usan letra menor para verse completos.
    documentoPdf.font('Helvetica-Bold').fontSize(12);
    const tamano = documentoPdf.widthOfString(cuadro.valor) > ancho ? 9 : 12;
    linea(documentoPdf, cuadro.valor, x + 8, y + 16, ancho, { fuente: 'Helvetica-Bold', tamano });
    linea(documentoPdf, cuadro.comprobante || cuadro.detalle || '', x + 8, y + 31, ancho, { tamano: 7 });
  });
  return y + alto + 4;
}

// Fila con bordes uniformes en todas sus celdas.
function dibujarFila(documentoPdf, celdas, anchos, y, { fondo, barra, color = COLORES.texto, negrita = false } = {}) {
  let x = PAGINA.izquierda;
  celdas.forEach(({ texto, align }, i) => {
    documentoPdf.lineWidth(GROSOR_TABLA);
    if (fondo) documentoPdf.rect(x, y, anchos[i], ALTO_FILA).fillAndStroke(fondo, COLORES.borde);
    else documentoPdf.rect(x, y, anchos[i], ALTO_FILA).stroke(COLORES.borde);
    if (barra && i === 0) documentoPdf.rect(x, y, ANCHO_BARRA, ALTO_FILA).fill(barra);
    linea(documentoPdf, texto, x + 5, y + 4, anchos[i] - 10, {
      fuente: negrita ? 'Helvetica-Bold' : 'Helvetica', tamano: 8, color, align,
    });
    x += anchos[i];
  });
  return y + ALTO_FILA;
}

const estiloMarca = (marca) => {
  const color = COLORES_REPORTE[marca];
  return color ? { fondo: color.fondo, barra: color.borde } : {};
};

const cabecera = (documentoPdf, titulos, anchos, y) =>
  dibujarFila(documentoPdf, titulos, anchos, y, { fondo: GRANATE, color: COLORES.blanco, negrita: true });

function dibujarTabla(documentoPdf, tabla, yInicial, saltar) {
  const { columnas, filas, resaltado = {}, cierre = [] } = tabla;
  const pesos = columnas.reduce((suma, c) => suma + c.ancho, 0);
  const anchos = columnas.map((c) => (c.ancho / pesos) * PAGINA.ancho);
  const alinear = (c) => (esNumerico(c.tipo) ? 'right' : 'left');
  const titulos = columnas.map((c) => ({ texto: c.titulo, align: alinear(c) }));
  let y = cabecera(documentoPdf, titulos, anchos, yInicial);

  filas.forEach((fila, indice) => {
    if (y + ALTO_FILA > PAGINA.limite) y = cabecera(documentoPdf, titulos, anchos, saltar());
    let marca = null;
    if (indice === resaltado.verde) marca = 'maximo';
    if (indice === resaltado.rojo) marca = 'minimo';
    const celdas = columnas.map((c) => ({ texto: formatear(fila[c.clave], c.tipo), align: alinear(c) }));
    y = dibujarFila(documentoPdf, celdas, anchos, y, estiloMarca(marca));
  });

  // Filas de cierre: la etiqueta ocupa las columnas previas al primer valor.
  if (cierre.length && y + ALTO_FILA * cierre.length > PAGINA.limite) {
    y = cabecera(documentoPdf, titulos, anchos, saltar());
  }
  cierre.forEach(({ marca, etiqueta, valores }) => {
    const primera = columnas.findIndex((c) => valores[c.clave] !== undefined);
    const desde = primera < 0 ? columnas.length : primera;
    y = dibujarFila(
      documentoPdf,
      [
        { texto: etiqueta, align: 'right' },
        ...columnas.slice(desde).map((c) => ({ texto: valores[c.clave] ?? '', align: alinear(c) })),
      ],
      [anchos.slice(0, desde).reduce((a, b) => a + b, 0), ...anchos.slice(desde)],
      y,
      { ...estiloMarca(marca), negrita: true },
    );
  });
  return y;
}

function dibujarResultado(documentoPdf, { tituloValor, filas }, yInicial) {
  const anchos = [190, 150, 110, PAGINA.ancho - 450];
  const titulos = ['Concepto', tituloValor, 'N.º comprobante', 'Detalle'];
  const celdas = filas.map((r) => [r.etiqueta, r.valor, r.comprobante || '—', r.detalle || '—']);
  // Se omite la columna que en todas sus filas está vacía.
  const visibles = titulos.map((_, c) => c).filter((c) => celdas.some((f) => f[c] && f[c] !== '—'));
  const anchosVisibles = visibles.map((c) => anchos[c]);
  // El espacio libre pasa a la última columna visible.
  anchosVisibles[anchosVisibles.length - 1] += PAGINA.ancho - anchosVisibles.reduce((a, b) => a + b, 0);
  const alinear = (fila) => visibles.map((c) => ({ texto: fila[c], align: 'left' }));
  let y = cabecera(documentoPdf, alinear(titulos), anchosVisibles, yInicial);
  filas.forEach((r, indice) => {
    y = dibujarFila(documentoPdf, alinear(celdas[indice]), anchosVisibles, y, estiloMarca(r.marca));
  });
}

function dibujarPies(documentoPdf) {
  const rango = documentoPdf.bufferedPageRange();
  for (let i = 0; i < rango.count; i += 1) {
    documentoPdf.switchToPage(rango.start + i);
    documentoPdf.moveTo(PAGINA.izquierda, 564).lineTo(PAGINA.izquierda + PAGINA.ancho, 564)
      .lineWidth(GROSOR_TABLA).stroke(GRANATE);
    linea(documentoPdf, 'ALTOKE POS · Documento interno', PAGINA.izquierda, 571, 300, { tamano: 7 });
    linea(documentoPdf, `Página ${i + 1} de ${rango.count}`, PAGINA.izquierda + PAGINA.ancho - 150, 571, 150, {
      tamano: 7, align: 'right',
    });
  }
}

module.exports = { generarReportePdf };
