import axios from 'axios';
import { registrarCampoServidor } from '../utilidades/validacionCampos.js';
const clienteApi = axios.create({
  baseURL: import.meta.env.VITE_URL_API || '/api',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});
clienteApi.interceptors.request.use((configuracion) => {
  const token = localStorage.getItem('altoke_token');
  if (token) {
    configuracion.headers.Authorization = `Bearer ${token}`;
  }
  return configuracion;
});
clienteApi.interceptors.response.use(
  (resp) => resp,
  async (error) => {
    if (error.response?.data instanceof Blob) {
      try {
        error.response.data = JSON.parse(await error.response.data.text());
      } catch {}
    }
    const estadoHttp = error.response?.status;
    if (estadoHttp === 401 || error.response?.data?.codigo === 'USUARIO_INACTIVO') {
      localStorage.removeItem('altoke_token');
      window.dispatchEvent(new Event('altoke:sesion-vencida'));
    } else if (estadoHttp === 403) {
      window.dispatchEvent(new Event('altoke:actualizar-rol'));
    }
    registrarCampoServidor(error.response?.data?.mensaje, error.response?.data?.campo);
    error.message =
      error.response?.data?.mensaje ||
      error.message ||
      'No se pudo conectar con el servidor.';
    return Promise.reject(error);
  },
);
export async function descargarArchivo(path, nombreCampo) {
  const resp = await clienteApi.get(path, { responseType: 'blob' });
  return { blob: resp.data, name: nombreCampo };
}
export function guardarArchivo(archivoBinario, nombreCampo) {
  const url = URL.createObjectURL(archivoBinario);
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreCampo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default clienteApi;
