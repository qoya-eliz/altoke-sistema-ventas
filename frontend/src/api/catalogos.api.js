import clienteApi from './clienteHttp.js';
export const obtenerCatalogos = () => clienteApi.get('/catalogos');
