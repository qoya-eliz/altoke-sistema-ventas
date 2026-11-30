// Significado único de los colores de los reportes (pantalla y PDF).
const color = (fondo, borde) => Object.freeze({ fondo, borde });

export const COLORES_REPORTE = Object.freeze({
  maximo: color('#DFF5E3', '#2E9E4F'),
  minimo: color('#FDE2E1', '#D64545'),
  promedio: color('#E1ECFB', '#3A73C9'),
  total: color('#F6EEDF', '#B8935A'),
  cantidad: color('#FFF3CD', '#E0A800'),
  productos: color('#FFE5D0', '#E8833A'),
  clientes: color('#F9E6F0', '#C2588F'),
  categorias: color('#F2F2F2', '#8A8A8A'),
  ultimoMes: color('#F9E6F0', '#C2588F'),
  participacion: color('#EDE0D4', '#9C7A5B'),
});

// Letra del contenido y bordes sin color.
export const TEXTO_REPORTE = '#1A1A1A';
export const BORDE_NEUTRO = '#B9B9B9';

// Solo para títulos, encabezados de tabla y líneas.
export const GRANATE = '#5A1A22';

export const FRANJA_FILTROS = Object.freeze({ fondo: '#FBF6D9', borde: '#E3C866' });

export const LEYENDA_COLORES =
  'Verde: valor máximo · Rojo: valor mínimo · Azul: promedio';
