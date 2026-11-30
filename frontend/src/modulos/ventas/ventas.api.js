import clienteApi from '../../api/clienteHttp.js';
const base = '/ventas';
export default {
  listar: (consultar = '', configuracion) => clienteApi.get(base + consultar, configuracion),
  obtener: (id, configuracion) => clienteApi.get(base + '/' + id, configuracion),
  crear: (datos, configuracion) => clienteApi.post(base, datos, configuracion),
};
