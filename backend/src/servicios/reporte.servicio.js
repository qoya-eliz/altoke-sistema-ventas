const repositorioReportes = require('../repositorios/reporte.repositorio.js');
const repositorioCategorias = require('../repositorios/categoria.repositorio.js');
const v = require('../utilidades/validaciones.js');
const { HORA_APERTURA, HORA_CIERRE, HORAS_ATENCION_DIA } = require('../configuracion/horarioAtencion.js');
const { LIMITES, MENSAJES, hoyEnLima } = require('../utilidades/comunes/catalogo-validaciones.js');
const { formatearFecha, formatearHora } = require('../utilidades/comunes/fechas.js');
const { criterioDelPeriodo } = require('../utilidades/comunes/rangos.js');
const {
  formatearImporte: importe,
  formatearSoles: soles,
  formatearDuracion,
  formatearPorcentaje: porcentaje,
  formatearCambio,
} = require('../utilidades/comunes/formatos.js');
const {
  TIPOS_REPORTE,
  INDICADORES,
  MENSAJES_INDICADORES,
  SIN_VENTAS,
} = require('../utilidades/comunes/tipos-reporte.js');

// Arma los reportes con una misma estructura, que usan la pantalla y el PDF:
// { tipo, titulo, secciones: [{ id, titulo, formula, subtitulo, nota, mensaje, opciones,
//   franja: { desde, hasta, criterio },
//   resumen: [{ etiqueta, valor, detalle, comprobante, marca }],
//   tablas: [{ columnas, filas, resaltado: { verde, rojo }, cierre: [{ etiqueta, valor }] }] }] }

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
  'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

const NOTA_MES_EN_CURSO = 'Mes en curso: se comparará cuando termine';
const SIN_ANTERIOR = 'Sin ventas el mes anterior';
const MES_REFERENCIA = 'Mes de referencia';
const NOTA_VPV = 'Los meses tienen distinto número de días; por eso también se muestra el ingreso promedio por día.';

const NOMBRES_AGRUPACION = { dia: 'Día', mes: 'Mes' };

const TABLAS_AUDITADAS = {
  categorias: 'Categorías',
  clientes: 'Clientes',
  productos: 'Productos',
  usuarios: 'Usuarios',
};

const columna = (clave, titulo, tipo, ancho) => ({ clave, titulo, tipo, ancho });

const COLUMNAS_VENTA = [
  columna('fecha', 'Fecha y hora', 'fechaHora', 15),
  columna('comprobante', 'N.º comprobante', 'texto', 13),
  columna('tipo', 'Tipo', 'texto', 8),
  columna('cliente', 'Cliente', 'texto', 22),
  columna('cajero', 'Cajero', 'texto', 20),
  columna('metodo', 'Método de pago', 'texto', 12),
  columna('total', 'Total', 'moneda', 10),
];

// ---------- Utilidades de formato y validación ----------

const numero = (valor) => Number(valor || 0);
const redondear = (valor, decimales = 2) => {
  const factor = 10 ** decimales;
  return Math.round(numero(valor) * factor) / factor;
};
const sumar = (filas, clave) => redondear(filas.reduce((suma, fila) => suma + fila[clave], 0));

function nombreMes(clave) {
  const [anio, mes] = clave.split('-');
  return `${MESES[Number(mes) - 1]} ${anio}`;
}

function mesAnterior(clave) {
  const [anio, mes] = clave.split('-').map(Number);
  return mes === 1 ? `${anio - 1}-12` : `${anio}-${String(mes - 1).padStart(2, '0')}`;
}

function diasDelMes(clave) {
  const [anio, mes] = clave.split('-').map(Number);
  return new Date(Date.UTC(anio, mes, 0)).getUTCDate();
}

// Variación porcentual sin redondear; null si no hay base de comparación.
const variacionEntre = (actual, anterior) => (anterior ? ((actual - anterior) / anterior) * 100 : null);

function fechaCorta(texto) {
  const [anio, mes, dia] = texto.split('-');
  return `${dia}/${mes}/${anio}`;
}

// Días calendario del rango, contando ambos extremos.
function diasDelRango({ desde, hasta }) {
  return Math.round((Date.parse(hasta) - Date.parse(desde)) / 86400000) + 1;
}

function validarRango(consulta, obligatorio = false) {
  const { desde = '', hasta = '' } = v.validarFechas(consulta);
  if (obligatorio && (!desde || !hasta)) {
    throw v.fallo('Seleccione el rango de fechas Desde y Hasta.');
  }
  return { desde, hasta };
}

function validarOpcion(valor, permitidos, porDefecto, etiqueta) {
  if (valor === undefined || valor === null || valor === '') {
    return porDefecto;
  }
  if (!permitidos.includes(valor)) {
    throw v.fallo(`${etiqueta} no es válido.`);
  }
  return valor;
}

// Rango obligatorio de un indicador; el error indica a cuál pertenece.
function validarRangoIndicador(consulta, { id, nombre }) {
  try {
    return validarRango({ desde: consulta[`${id}_desde`], hasta: consulta[`${id}_hasta`] }, true);
  } catch (error) {
    throw v.fallo(`${nombre}: ${error.message}`, error.estadoHttp, `${id}_${error.campo || 'desde'}`);
  }
}

// Indicadores pedidos, en el orden de las pestañas; sin el parámetro van todos.
function validarSecciones(valor) {
  if (valor === undefined) return INDICADORES;
  const pedidas = typeof valor === 'string' ? valor.split(',').filter(Boolean) : [];
  if (!pedidas.length) {
    throw v.fallo(MENSAJES_INDICADORES.sinSecciones, 400, 'secciones');
  }
  if (pedidas.some((id) => !INDICADORES.some((i) => i.id === id))) {
    throw v.fallo('El indicador solicitado no existe.', 400, 'secciones');
  }
  return INDICADORES.filter((i) => pedidas.includes(i.id));
}

// Extremo del rango del VPV ('AAAA-MM'); solo admite meses disponibles.
function validarMes(consulta, extremo, disponibles, porDefecto) {
  const mes = consulta[`vpv_mes_${extremo}`] || '';
  const anio = consulta[`vpv_anio_${extremo}`] || '';
  if (!mes && !anio) return porDefecto;
  const clave = `${anio}-${String(mes).padStart(2, '0')}`;
  if (!disponibles.includes(clave)) {
    const cual = extremo === 'desde' ? 'inicial' : 'final';
    throw v.fallo(`El mes ${cual} no es válido: elija un mes con ventas.`, 400, `vpv_mes_${extremo}`);
  }
  return clave;
}

// Meses calendario entre dos claves 'AAAA-MM', ambas incluidas.
function mesesEntre(desde, hasta) {
  const meses = [];
  for (let mes = hasta; desde && mes >= desde; mes = mesAnterior(mes)) {
    meses.unshift(mes);
  }
  return meses;
}

function validarNumeroComprobante(valor = '') {
  if (typeof valor !== 'string' || valor.trim().length > LIMITES.busqueda) {
    throw v.fallo(MENSAJES.longitudMaxima('El número de comprobante', LIMITES.busqueda), 400, 'numero');
  }
  return valor.trim();
}

function textoRango({ desde, hasta }) {
  if (!desde && !hasta) {
    return 'Todos los registros';
  }
  return `${desde ? fechaCorta(desde) : 'Inicio'} al ${hasta ? fechaCorta(hasta) : 'hoy'}`;
}

// Índice de la fila con el mayor valor (ignora nulos).
function indiceMayor(filas, obtenerValor) {
  let mayor = null;
  filas.forEach((fila, indice) => {
    const valor = obtenerValor(fila);
    if (valor !== null && (mayor === null || valor > obtenerValor(filas[mayor]))) {
      mayor = indice;
    }
  });
  return mayor;
}

// Índices de la fila con valor máximo y mínimo (primera aparición).
// Si hay menos de dos valores distintos, no se resalta nada.
function extremos(filas, obtenerValor) {
  const max = indiceMayor(filas, obtenerValor);
  const min = indiceMayor(filas, (fila) => (obtenerValor(fila) === null ? null : -obtenerValor(fila)));
  if (max === null || obtenerValor(filas[max]) === obtenerValor(filas[min])) {
    return { max: null, min: null };
  }
  return { max, min };
}

const franja = ({ desde, hasta }) => ({
  desde: desde ? fechaCorta(desde) : 'Inicio',
  hasta: fechaCorta(hasta || hoyEnLima()),
  criterio: criterioDelPeriodo({ desde, hasta }),
});

// Tarjeta del resumen; en el PDF también es una fila de la tabla Resultado.
const tarjeta = (marca, etiqueta, valor, detalle = '', comprobante = '') =>
  ({ marca, etiqueta, valor, detalle, comprobante });

const COLUMNAS_DETALLE_VENTA = [
  columna('n', 'N.º', 'entero', 5),
  columna('fecha', 'Fecha', 'fecha', 10),
  columna('fecha', 'Hora', 'hora', 7),
  columna('comprobante', 'N.º comprobante', 'texto', 13),
  columna('cliente', 'Cliente', 'texto', 25),
  columna('cajero', 'Cajero', 'texto', 21),
  columna('total', 'Total (S/)', 'importe', 10),
];

const numerar = (filas) => filas.map((fila, indice) => ({ n: indice + 1, ...fila }));

// Fila de cierre: etiqueta y valores bajo sus columnas.
const filaCierre = (marca, etiqueta, valores = {}) => ({ marca, etiqueta, valores });

// Cierre de las tablas de ventas: promedio y total.
function cierreVentas(filas) {
  const total = sumar(filas, 'total');
  return [
    filaCierre('promedio', 'Promedio por venta', { total: importe(filas.length ? total / filas.length : 0) }),
    filaCierre('total', `TOTAL (${filas.length} ventas)`, { total: importe(total) }),
  ];
}

// Fila de una venta para las tablas de los reportes.
function filaVenta(venta) {
  return {
    id_venta: venta.id_venta,
    fecha: venta.fecha_hora_fin,
    comprobante: venta.comprobante,
    tipo: venta.tipo_comprobante,
    cliente: venta.cliente,
    cajero: venta.cajero,
    metodo: venta.metodo_pago,
    total: numero(venta.total),
  };
}

// ---------- Servicio ----------

class ServicioReportes {
  tiposDisponibles() {
    return TIPOS_REPORTE;
  }

  async generar(tipo, consulta = {}) {
    const definicion = TIPOS_REPORTE.find((t) => t.tipo === tipo);
    if (!definicion) {
      throw v.fallo('El tipo de reporte solicitado no existe.', 404);
    }
    const constructores = {
      comprobantes: () => this.reporteComprobantes(consulta),
      fechas: () => this.reporteFechas(consulta),
      indicadores: () => this.reporteIndicadores(consulta),
      extremos: () => this.reporteExtremos(consulta),
      eliminados: () => this.reporteEliminados(consulta),
      ingresos: () => this.reporteIngresos(consulta),
    };
    const reporte = await constructores[tipo]();
    return { ...definicion, ...reporte };
  }

  // Los comprobantes se descargan uno por uno, sin PDF de listado.
  async generarExportable(tipo, consulta) {
    if (tipo === 'comprobantes') {
      throw v.fallo('Descargue el PDF de cada comprobante desde "Ver detalle".', 404);
    }
    return this.generar(tipo, consulta);
  }

  // 1. Comprobantes emitidos, del más reciente al más antiguo.
  async reporteComprobantes(consulta) {
    const rango = validarRango(consulta);
    const buscado = validarNumeroComprobante(consulta.numero);
    const ventas = await repositorioReportes.listarVentas({ ...rango, numero: buscado });
    const filas = ventas.map(filaVenta).reverse();

    return {
      filtros: [{ etiqueta: 'Rango', valor: textoRango(rango) }],
      secciones: [{
        id: 'comprobantes',
        mensaje: filas.length ? '' : SIN_VENTAS,
        tablas: [{
          columnas: [...COLUMNAS_VENTA, columna('id_venta', 'Acción', 'detalle', 10)],
          filas,
        }],
      }],
    };
  }

  // 2. Ventas individuales del rango en orden cronológico.
  async reporteFechas(consulta) {
    const rango = validarRango(consulta, true);
    const filas = numerar((await repositorioReportes.listarVentas(rango)).map(filaVenta));
    const total = sumar(filas, 'total');

    // Día con el mayor importe vendido.
    const dias = new Map();
    for (const fila of filas) {
      const dia = formatearFecha(fila.fecha);
      const acumulado = dias.get(dia) || { dia, total: 0, cantidad: 0 };
      acumulado.total += fila.total;
      acumulado.cantidad += 1;
      dias.set(dia, acumulado);
    }
    const mejor = [...dias.values()].reduce((a, b) => (!a || b.total > a.total ? b : a), null);

    return {
      secciones: [{
        id: 'fechas',
        franja: franja(rango),
        mensaje: filas.length ? '' : SIN_VENTAS,
        resumen: [
          tarjeta('cantidad', 'Cantidad de ventas', String(filas.length)),
          tarjeta('total', 'Total vendido', soles(total)),
          tarjeta('promedio', 'Promedio por venta', filas.length ? soles(total / filas.length) : '—'),
          tarjeta('maximo', 'Día con mayor venta', mejor?.dia || '—',
            mejor ? `${soles(mejor.total)} · ${mejor.cantidad} ventas` : ''),
        ],
        tablas: [{ columnas: COLUMNAS_DETALLE_VENTA, filas, cierre: cierreVentas(filas) }],
      }],
    };
  }

  // 3. Indicadores de gestión: cada uno con sus propios filtros.
  async reporteIndicadores(consulta) {
    const pedidos = validarSecciones(consulta.secciones);
    const constructores = {
      ta: (indicador) => this.seccionTa(consulta, indicador),
      tpp: (indicador) => this.seccionTpp(consulta, indicador),
      vpv: () => this.seccionVpv(consulta),
      idp: (indicador) => this.seccionIdp(consulta, indicador),
    };
    const secciones = await Promise.all(pedidos.map(async (indicador) => ({
      id: indicador.id,
      titulo: indicador.nombre,
      pregunta: indicador.pregunta,
      lectura: indicador.lectura,
      formula: indicador.formula,
      ...(await constructores[indicador.id](indicador)),
    })));
    const siglas = pedidos.map((i) => i.sigla).join(', ');
    const completo = pedidos.length === INDICADORES.length;

    return {
      titulo: completo ? 'Indicadores de gestión' : `Indicadores de gestión (${siglas})`,
      secciones,
    };
  }

  // TA – Tiempo de atención: suma de tiempos entre cantidad de ventas.
  async seccionTa(consulta, indicador) {
    const rango = validarRangoIndicador(consulta, indicador);
    const agrupar = validarOpcion(consulta.ta_ver_por, ['dia', 'mes'], 'dia', 'La opción "Ver por" del TA');
    const cajeros = await repositorioReportes.cajerosConVentas();
    const id_usuario = validarOpcion(
      consulta.ta_id_usuario, cajeros.map((c) => String(c.id_usuario)), '', 'El cajero',
    );
    const cajero = cajeros.find((c) => String(c.id_usuario) === id_usuario);
    const grupos = await repositorioReportes.ventasAgrupadas({ ...rango, agrupar, id_usuario });
    const promedio = (tiempo, cantidad) => (cantidad ? tiempo / cantidad : 0);
    const filas = grupos.map((g) => ({
      periodo: agrupar === 'dia' ? fechaCorta(g.periodo) : nombreMes(g.periodo),
      cantidad: numero(g.cantidad_ventas),
      tiempo: promedio(numero(g.tiempo_total), numero(g.cantidad_ventas)),
    }));
    const ventas = sumar(filas, 'cantidad');
    const tiempoTotal = grupos.reduce((suma, g) => suma + numero(g.tiempo_total), 0);
    const { max, min } = extremos(filas, (f) => f.tiempo);
    const mayor = indiceMayor(filas, (f) => f.tiempo);
    const menor = indiceMayor(filas, (f) => -f.tiempo);
    const extremo = (marca, etiqueta, i) => (i === null
      ? tarjeta(marca, etiqueta, '—')
      : tarjeta(marca, etiqueta, formatearDuracion(filas[i].tiempo), filas[i].periodo));

    return {
      subtitulo: `Ver por: ${NOMBRES_AGRUPACION[agrupar]} · Cajero: ${cajero?.nombre || 'Todos'}`,
      opciones: { cajeros },
      franja: franja(rango),
      mensaje: ventas ? '' : SIN_VENTAS,
      resumen: [
        tarjeta('promedio', 'Tiempo promedio del periodo',
          ventas ? formatearDuracion(promedio(tiempoTotal, ventas)) : '—'),
        extremo('maximo', 'Tiempo máximo', mayor),
        extremo('minimo', 'Tiempo mínimo', menor),
        tarjeta('cantidad', 'Ventas consideradas', String(ventas)),
      ],
      tablas: [{
        columnas: [
          columna('periodo', agrupar === 'dia' ? 'Fecha' : 'Mes', 'texto', 44),
          columna('cantidad', 'N.º de ventas', 'entero', 28),
          columna('tiempo', 'Tiempo promedio', 'duracion', 28),
        ],
        filas,
        resaltado: { verde: max, rojo: min },
      }],
    };
  }

  // TPP – Transacciones por periodo, con detalle por hora del día.
  async seccionTpp(consulta, indicador) {
    const rango = validarRangoIndicador(consulta, indicador);
    const porHora = await repositorioReportes.ventasPorHora(rango);
    const dias = diasDelRango(rango);
    const horasAtencion = dias * HORAS_ATENCION_DIA;
    const ventasDe = new Map(porHora.map((h) => [numero(h.hora), numero(h.cantidad_ventas)]));
    const total = porHora.reduce((suma, h) => suma + numero(h.cantidad_ventas), 0);
    const parte = (cantidad) => (total ? redondear((cantidad / total) * 100, 1) : 0);
    const horario = (hora) => `${String(hora).padStart(2, '0')}:00–${String(hora + 1).padStart(2, '0')}:00`;

    const filas = Array.from({ length: HORAS_ATENCION_DIA }, (_, i) => {
      const hora = HORA_APERTURA + i;
      const cantidad = ventasDe.get(hora) || 0;
      return { hora: horario(hora), cantidad, porHora: redondear(cantidad / dias), parte: parte(cantidad) };
    });
    const indices = extremos(filas, (f) => f.cantidad);
    const mayor = indiceMayor(filas, (f) => f.cantidad);
    const menor = indiceMayor(filas, (f) => -f.cantidad);
    const extremo = (marca, etiqueta, i) => (total
      ? tarjeta(marca, etiqueta, filas[i].hora,
        `${filas[i].cantidad} ventas · ${filas[i].porHora.toFixed(2)} ventas por hora`)
      : tarjeta(marca, etiqueta, '—'));

    const fuera = total - sumar(filas, 'cantidad');
    if (fuera) {
      filas.push({ hora: 'Fuera de horario', cantidad: fuera, porHora: null, parte: parte(fuera) });
    }

    return {
      franja: franja(rango),
      mensaje: total ? '' : SIN_VENTAS,
      resumen: [
        tarjeta('promedio', 'Ventas por hora del periodo', (total / horasAtencion).toFixed(2),
          `${total} ventas ÷ ${horasAtencion} horas`),
        extremo('maximo', 'Hora con más ventas', mayor),
        extremo('minimo', 'Hora con menos ventas', menor),
        tarjeta('cantidad', 'Ventas registradas', String(total)),
      ],
      tablas: [{
        titulo: 'Ventas por hora del día',
        columnas: [
          columna('hora', 'Hora del día', 'texto', 34),
          columna('cantidad', 'N.º de ventas', 'entero', 22),
          columna('porHora', 'Ventas por hora', 'decimal2', 22),
          columna('parte', '% del total', 'porcentaje', 22),
        ],
        filas: total ? filas : [],
        resaltado: { verde: indices.max, rojo: indices.min },
        cierre: [filaCierre('total', 'TOTAL', { cantidad: String(total), parte: porcentaje(total ? 100 : 0) })],
      }],
    };
  }

  // VPV – Cambio entre meses cerrados; el mes en curso solo acumula ingresos.
  async seccionVpv(consulta) {
    const registrados = await repositorioReportes.ingresosMensuales();
    const ingresos = new Map(registrados.map((m) => [m.mes, numero(m.ingresos)]));
    const hoy = hoyEnLima();
    const mesActual = hoy.slice(0, 7);
    const disponibles = [...new Set([...ingresos.keys(), mesActual])]
      .filter((mes) => mes <= mesActual)
      .sort();
    // Por defecto: desde tres meses antes del mes actual.
    const referencia = mesAnterior(mesAnterior(mesAnterior(mesActual)));
    const desde = validarMes(consulta, 'desde', disponibles, disponibles.find((m) => m >= referencia));
    const hasta = validarMes(consulta, 'hasta', disponibles, mesActual);
    if (desde > hasta) {
      throw v.fallo(MENSAJES_INDICADORES.rangoMeses, 400, 'vpv_mes_desde');
    }

    const datos = mesesEntre(desde, hasta).map((clave, indice) => {
      const enCurso = clave === mesActual;
      const total = ingresos.get(clave) || 0;
      const dias = enCurso ? Number(hoy.slice(8)) : diasDelMes(clave);
      const diario = total / dias;
      const previo = mesAnterior(clave);
      const totalPrevio = ingresos.get(previo) || 0;
      const comparable = indice > 0 && !enCurso;
      return {
        clave,
        mes: nombreMes(clave),
        total,
        dias,
        diario,
        enCurso,
        esReferencia: indice === 0 && !enCurso,
        cambio: comparable ? variacionEntre(total, totalPrevio) : null,
        cambioDia: comparable ? variacionEntre(diario, totalPrevio / diasDelMes(previo)) : null,
      };
    });
    const cerrados = datos.filter((f) => !f.enCurso && ingresos.has(f.clave));
    const suficientes = cerrados.length >= 2;
    const texto = (fila, valor, enCurso) => {
      if (fila.enCurso) return enCurso;
      if (fila.esReferencia) return MES_REFERENCIA;
      return valor === null ? SIN_ANTERIOR : formatearCambio(valor);
    };

    const subida = indiceMayor(datos, (f) => (f.cambio > 0 ? f.cambio : null));
    const bajada = indiceMayor(datos, (f) => (f.cambio < 0 ? -f.cambio : null));
    const extremo = (marca, etiqueta, i, vacio) => (i === null
      ? tarjeta(marca, etiqueta, vacio)
      : tarjeta(marca, etiqueta, formatearCambio(datos[i].cambio), datos[i].mes));
    const ultimo = cerrados.at(-1);
    const resumen = suficientes
      ? [
          extremo('maximo', 'Mayor subida', subida, 'No hubo subidas en el rango'),
          extremo('minimo', 'Mayor bajada', bajada, 'No hubo bajadas en el rango'),
          tarjeta('ultimoMes', 'Último mes cerrado', ultimo.mes, soles(ultimo.total)),
          tarjeta('cantidad', 'Meses comparados', String(cerrados.length), 'Meses cerrados del rango'),
        ]
      : [];

    const tablas = [{
      columnas: [
        columna('mes', 'Mes', 'texto', 15),
        columna('ingresos', 'Ingresos (S/)', 'importe', 13),
        columna('dias', 'Días', 'entero', 7),
        columna('diario', 'Ingreso promedio por día', 'moneda', 18),
        columna('cambio', 'Cambio del total', 'texto', 31),
        columna('cambioDia', 'Cambio por día', 'texto', 16),
      ],
      filas: datos.map((f) => ({
        mes: f.mes,
        ingresos: redondear(f.total),
        dias: f.dias,
        diario: redondear(f.diario),
        cambio: texto(f, f.cambio, NOTA_MES_EN_CURSO),
        cambioDia: texto(f, f.cambioDia, '—'),
      })),
      resaltado: { verde: subida, rojo: bajada },
    }];
    // Con dos meses cerrados se agrega el bloque de comparación.
    if (cerrados.length === 2) {
      const [base, comparado] = cerrados;
      tablas.unshift({
        titulo: 'Comparación de los dos meses',
        columnas: [columna('concepto', 'Concepto', 'texto', 50), columna('valor', 'Valor', 'texto', 50)],
        filas: [
          { concepto: 'Mes de referencia', valor: base.mes },
          { concepto: 'Mes comparado', valor: comparado.mes },
          { concepto: 'Cambio del total', valor: texto(comparado, comparado.cambio) },
          { concepto: 'Cambio por día', valor: texto(comparado, comparado.cambioDia) },
        ],
        sinConteo: true,
      });
    }
    const partes = (clave) => ({ anio: clave.slice(0, 4), mes: String(Number(clave.slice(5))) });

    return {
      franja: { desde: nombreMes(desde), hasta: nombreMes(hasta), criterio: 'Personalizado' },
      mensaje: suficientes ? '' : MENSAJES_INDICADORES.mesesInsuficientes,
      nota: NOTA_VPV,
      resumen,
      opciones: {
        desde: partes(desde),
        hasta: partes(hasta),
        meses: disponibles.map((clave) => ({ ...partes(clave), nombre: MESES[Number(clave.slice(5)) - 1] })),
      },
      tablas,
    };
  }

  // IDP – Índice de demanda de producto
  async seccionIdp(consulta, indicador) {
    const rango = validarRangoIndicador(consulta, indicador);
    const limite = validarOpcion(consulta.idp_mostrar, ['5', '10', 'todos'], '10', 'La opción "Mostrar" del IDP');
    const productos = await repositorioReportes.unidadesPorProducto(rango);
    const total = productos.reduce((suma, p) => suma + numero(p.unidades), 0);
    const parte = (unidades) => (total ? redondear((unidades / total) * 100, 1) : 0);
    const todas = numerar(productos.map((p) => ({
      producto: p.producto,
      categoria: p.categoria,
      unidades: numero(p.unidades),
      idp: parte(numero(p.unidades)),
    })));
    const listado = limite === 'todos' ? todas : todas.slice(0, Number(limite));
    const unidadesListado = sumar(listado, 'unidades');
    const conjunto = limite === 'todos' ? 'Todos' : `Top ${limite}`;
    const filas = [...listado];
    if (todas.length > listado.length) {
      const resto = total - unidadesListado;
      filas.push({ n: null, producto: 'Otros productos', categoria: '', unidades: resto, idp: parte(resto) });
    }
    const producto = (marca, etiqueta, fila) => tarjeta(marca, etiqueta,
      `${fila.unidades} unid. · ${porcentaje(fila.idp)}`, fila.producto);

    return {
      subtitulo: `Mostrar: ${conjunto}`,
      franja: franja(rango),
      mensaje: todas.length ? '' : SIN_VENTAS,
      resumen: listado.length
        ? [
            producto('maximo', 'Producto más vendido', listado[0]),
            producto('minimo', 'Producto menos vendido del listado', listado.at(-1)),
            tarjeta('participacion', 'Participación del listado', porcentaje(parte(unidadesListado)),
              `${unidadesListado} unidades en ${listado.length} productos`),
            tarjeta('cantidad', 'Unidades vendidas', String(total)),
          ]
        : [],
      tablas: [{
        columnas: [
          columna('n', 'N.º', 'entero', 6),
          columna('producto', 'Producto', 'texto', 46),
          columna('categoria', 'Categoría', 'texto', 24),
          columna('unidades', 'Unidades', 'entero', 12),
          columna('idp', 'IDP (%)', 'porcentaje', 12),
        ],
        filas,
        resaltado: { verde: filas.length ? 0 : null, rojo: listado.length > 1 ? listado.length - 1 : null },
        cierre: [filaCierre('total', 'TOTAL', { unidades: String(total), idp: porcentaje(total ? 100 : 0) })],
      }],
    };
  }

  // 4. Venta máxima, mínima y promedio.
  async reporteExtremos(consulta) {
    const rango = validarRango(consulta, true);
    const filas = numerar((await repositorioReportes.listarVentas(rango)).map(filaVenta));
    const indices = extremos(filas, (f) => f.total);
    const total = sumar(filas, 'total');
    const promedio = filas.length ? total / filas.length : 0;
    // Si todos los montos son iguales, se describe la primera venta.
    const venta = (marca, etiqueta, i) => {
      const fila = filas[i ?? 0];
      return fila
        ? tarjeta(marca, etiqueta, soles(fila.total),
          `${fila.cliente} · ${formatearFecha(fila.fecha)} ${formatearHora(fila.fecha)}`, fila.comprobante)
        : tarjeta(marca, etiqueta, '—');
    };
    const resumen = [
      venta('maximo', 'Venta máxima', indices.max),
      venta('minimo', 'Venta mínima', indices.min),
      tarjeta('promedio', 'Promedio', filas.length ? soles(promedio) : '—',
        filas.length ? `${soles(total)} ÷ ${filas.length} ventas` : ''),
      tarjeta('cantidad', 'Cantidad de ventas', String(filas.length)),
    ];
    // La tabla Resultado muestra los tres importes.
    const montos = [filas[indices.max ?? 0]?.total, filas[indices.min ?? 0]?.total, promedio];
    const resultado = filas.length
      ? { tituloValor: 'Valor (S/)', filas: resumen.slice(0, 3).map((r, i) => ({ ...r, valor: importe(montos[i]) })) }
      : null;
    const columnas = [...COLUMNAS_DETALLE_VENTA];
    columnas.splice(6, 0, columna('metodo', 'Método de pago', 'texto', 13));

    return {
      secciones: [{
        id: 'extremos',
        franja: franja(rango),
        mensaje: filas.length ? '' : SIN_VENTAS,
        resumen,
        resultado,
        tablas: [{
          columnas,
          filas,
          resaltado: { verde: indices.max, rojo: indices.min },
          cierre: cierreVentas(filas),
        }],
      }],
    };
  }

  // 5. Registros desactivados (eliminación lógica).
  async reporteEliminados(consulta) {
    const rango = validarRango(consulta);
    const tabla = validarOpcion(consulta.tabla, Object.keys(TABLAS_AUDITADAS), '', 'La tabla');
    const registros = await repositorioReportes.eliminacionesLogicas({ ...rango, tabla });
    const filas = numerar(registros.map((r) => ({
      fecha: r.fecha_eliminacion,
      tabla: TABLAS_AUDITADAS[r.tabla_origen] || r.tabla_origen,
      registro: r.descripcion,
      usuario: r.nom_usuario || '—',
    })));
    const porTabla = ['productos', 'clientes', 'categorias'].map((clave) => tarjeta(
      clave,
      TABLAS_AUDITADAS[clave],
      String(registros.filter((r) => r.tabla_origen === clave).length),
    ));

    return {
      secciones: [{
        id: 'eliminados',
        subtitulo: `Tabla: ${tabla ? TABLAS_AUDITADAS[tabla] : 'Todas'}`,
        franja: franja(rango),
        mensaje: filas.length ? '' : 'No hay registros eliminados en el periodo elegido. Cambie las fechas para ver resultados.',
        resumen: [tarjeta('total', 'Total de registros eliminados', String(filas.length)), ...porTabla],
        tablas: [{
          columnas: [
            columna('n', 'N.º', 'entero', 5),
            columna('fecha', 'Fecha', 'fecha', 10),
            columna('fecha', 'Hora', 'hora', 7),
            columna('tabla', 'Tabla de origen', 'texto', 15),
            columna('registro', 'Descripción', 'texto', 46),
            columna('usuario', 'Usuario', 'texto', 17),
          ],
          filas,
          cierre: [filaCierre('total', `TOTAL: ${filas.length} registros eliminados`)],
        }],
      }],
    };
  }

  // 6. Ingresos por producto vendido, de mayor a menor.
  async reporteIngresos(consulta) {
    const rango = validarRango(consulta, true);
    const id_categoria = consulta.id_categoria
      ? v.entero(consulta.id_categoria, 'La categoría', 1, 'id_categoria')
      : null;
    const categoria = id_categoria ? await repositorioCategorias.buscarPorId(id_categoria) : null;
    if (id_categoria && !categoria) {
      throw v.fallo('Categoría no encontrada.', 404);
    }
    const productos = await repositorioReportes.ingresosPorProducto({ ...rango, id_categoria });
    const filas = numerar(productos.map((p) => ({
      producto: p.producto,
      categoria: p.categoria,
      unidades: numero(p.unidades),
      ingresos: numero(p.ingresos),
    })));
    const indices = extremos(filas, (f) => f.ingresos);
    const total = sumar(filas, 'ingresos');
    const promedio = filas.length ? total / filas.length : 0;
    const producto = (marca, etiqueta, fila) => tarjeta(marca, etiqueta,
      fila ? soles(fila.ingresos) : '—', fila?.producto || '');

    return {
      secciones: [{
        id: 'ingresos',
        subtitulo: `Categoría: ${categoria ? categoria.nombre : 'Todas'}`,
        franja: franja(rango),
        mensaje: filas.length ? '' : SIN_VENTAS,
        resumen: [
          producto('maximo', 'Producto con mayor ingreso', filas[0]),
          producto('minimo', 'Producto con menor ingreso', filas.at(-1)),
          tarjeta('promedio', 'Promedio por producto', filas.length ? soles(promedio) : '—',
            filas.length ? `${soles(total)} ÷ ${filas.length} productos` : ''),
          tarjeta('total', 'Ingreso total', soles(total), `${sumar(filas, 'unidades')} unidades`),
        ],
        tablas: [{
          columnas: [
            columna('n', 'N.º', 'entero', 6),
            columna('producto', 'Producto', 'texto', 46),
            columna('categoria', 'Categoría', 'texto', 24),
            columna('unidades', 'Unidades', 'entero', 12),
            columna('ingresos', 'Ingreso (S/)', 'importe', 12),
          ],
          filas,
          resaltado: { verde: indices.max, rojo: indices.min === null ? null : filas.length - 1 },
          cierre: [
            filaCierre('promedio', 'Promedio por producto', { ingresos: importe(promedio) }),
            filaCierre('total', 'TOTAL DE INGRESOS', { ingresos: importe(total) }),
          ],
        }],
      }],
    };
  }
}

module.exports = new ServicioReportes();
