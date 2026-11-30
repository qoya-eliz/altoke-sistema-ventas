import clienteApi from '../../api/clienteHttp.js';
const base = '/productos';
export default {
  listar: (consultar = '', configuracion) => clienteApi.get(base + consultar, configuracion),
  obtener: (id, configuracion) => clienteApi.get(base + '/' + id, configuracion),
  metricas: (configuracion) => clienteApi.get(base + '/metricas', configuracion),
  crear: (datos, configuracion) => clienteApi.post(base, datos, configuracion),
  actualizar: (id, datos, configuracion) => clienteApi.put(base + '/' + id, datos, configuracion),
  buscarPuntoVenta: (consultar = '', configuracion) => clienteApi.get(base + '/buscar-punto-venta' + consultar, configuracion),
};
