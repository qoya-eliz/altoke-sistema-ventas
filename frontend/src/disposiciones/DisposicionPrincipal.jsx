import { titulos } from '../aplicacion/rutas.configuracion.js';
import { Outlet, useLocation } from 'react-router-dom';
import MenuLateral from './MenuLateral.jsx';
import Encabezado from './Encabezado.jsx';
export default function DisposicionPrincipal() {
  const { pathname } = useLocation();
  return (
    <div className="contenedor-aplicacion">
      <MenuLateral />
      <div className="contenedor-principal">
        <Encabezado titulo={titulos[pathname] || 'ALTOKE POS'} />
        <main className="flex-grow-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
