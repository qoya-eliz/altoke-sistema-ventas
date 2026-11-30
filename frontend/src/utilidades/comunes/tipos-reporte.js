// Tipos de reporte del administrador (backend y frontend).
export const TIPOS_REPORTE = Object.freeze([
  { tipo: 'comprobantes', titulo: 'Comprobantes de venta' },
  { tipo: 'fechas', titulo: 'Ventas por fechas' },
  { tipo: 'indicadores', titulo: 'Indicadores de gestión' },
  { tipo: 'extremos', titulo: 'Máximo, mínimo y promedio de ventas' },
  { tipo: 'eliminados', titulo: 'Registros eliminados (eliminación lógica)' },
  { tipo: 'ingresos', titulo: 'Ingresos por producto' },
]);

// Pestañas de los indicadores, en orden.
export const INDICADORES = Object.freeze([
  {
    id: 'ta',
    sigla: 'TA',
    nombre: 'Tiempo de atención (TA)',
    pregunta: '¿Cuánto demora la caja en atender a cada cliente?',
    lectura: 'Es el tiempo promedio de cada venta, desde que se empieza a registrar hasta que se cobra. Ejemplo: 1 min 40 s.',
    formula: 'TA = Tiempo total de atención en ventas ÷ Número total de clientes atendidos.',
  },
  {
    id: 'tpp',
    sigla: 'TPP',
    nombre: 'Transacciones por periodo (TPP)',
    pregunta: '¿Cuántas ventas se atienden por hora y a qué hora llegan más clientes?',
    lectura: 'Ejemplo: 2.9 ventas por hora significa que, en cada hora que la tienda estuvo abierta, se hicieron casi 3 ventas. La hora con más ventas indica cuándo conviene reforzar la caja.',
    formula: 'TPP = Total de comprobantes emitidos en el periodo ÷ Total de horas de atención del periodo.',
  },
  {
    id: 'vpv',
    sigla: 'VPV',
    nombre: 'Variación porcentual de ventas (VPV)',
    pregunta: '¿Las ventas del mes subieron o bajaron frente al mes anterior?',
    lectura: '+2.4 % significa que el mes vendió 2.4 % más que el anterior; -6.0 % significa que vendió 6 % menos. El primer mes elegido es el mes de referencia. El mes actual muestra lo vendido hasta hoy y se compara cuando termine.',
    formula: 'VPV = ((Ingresos del mes actual - Ingresos del mes anterior) ÷ Ingresos del mes anterior) × 100.',
  },
  {
    id: 'idp',
    sigla: 'IDP',
    nombre: 'Índice de demanda de producto (IDP)',
    pregunta: '¿Qué productos se venden más?',
    lectura: '14.2 % significa que, de cada 100 unidades vendidas, 14 fueron de ese producto.',
    formula: 'IDP = (Unidades vendidas del producto ÷ Total de unidades vendidas) × 100.',
  },
]);

export const SIN_VENTAS = 'No hay ventas en el periodo elegido. Cambie las fechas para ver resultados.';

export const MENSAJES_INDICADORES = Object.freeze({
  rangoMeses: 'El mes inicial no puede ser posterior al mes final',
  sinSecciones: 'Selecciona al menos un indicador',
  mesesInsuficientes: 'Se necesita un mínimo de dos meses de registro para calcular este indicador.',
});
