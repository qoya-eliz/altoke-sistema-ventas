import clienteApi from '../../api/clienteHttp.js';
const base = '/clientes';
export default {
  listar: (consultar = '', configuracion) => clienteApi.get(base + consultar, configuracion),
  obtener: (id, configuracion) => clienteApi.get(base + '/' + id, configuracion),
  metricas: (configuracion) => clienteApi.get(base + '/metricas', configuracion),
  crear: (datos, configuracion) => clienteApi.post(base, datos, configuracion),
  actualizar: (id, datos, configuracion) => clienteApi.put(base + '/' + id, datos, configuracion),
  eliminar: (id, configuracion) => clienteApi.delete(base + '/' + id, configuracion),
  buscar: (consultar = '', configuracion) => clienteApi.get(base + '/buscar' + consultar, configuracion),
};
