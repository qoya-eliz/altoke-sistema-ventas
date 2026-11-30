import { Navigate, Outlet } from 'react-router-dom';
import { useAutenticacion } from '../ganchos/useAutenticacion.js';
function rutaInicial(rol) {
  return rol === 'Administrador' ? '/reportes' : '/ventas';
}
export default function RutaProtegida({ roles = ['Administrador', 'Cajero'] }) {
  const { usuario } = useAutenticacion();
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }
  if (!roles.includes(usuario.rol)) {
    return <Navigate to={rutaInicial(usuario.rol)} replace />;
  }
  return <Outlet />;
}
