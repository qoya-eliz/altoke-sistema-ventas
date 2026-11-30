import clienteApi from '../../api/clienteHttp.js';
export default {
  iniciarSesion: (datos) => clienteApi.post('/autenticacion/iniciar-sesion', datos),
  perfil: () => clienteApi.get('/autenticacion/perfil'),
};
