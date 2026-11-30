import clienteApi, { descargarArchivo } from '../../api/clienteHttp.js';

const base = '/reportes';

export default {
  generar: (tipo, parametros, configuracion) =>
    clienteApi.get(`${base}/${tipo}?${new URLSearchParams(parametros)}`, configuracion),
  descargarPdf: (tipo, parametros) =>
    descargarArchivo(`${base}/${tipo}/pdf?${new URLSearchParams(parametros)}`),
};
