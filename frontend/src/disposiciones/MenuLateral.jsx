import { NavLink } from 'react-router-dom';
import { useGuardiaNavegacion } from '../ganchos/useCambiosSinGuardar.js';
import { useAutenticacion } from '../ganchos/useAutenticacion.js';

export default function MenuLateral() {
  const { usuario, cerrarSesion } = useAutenticacion();
  const { solicitarAccion } = useGuardiaNavegacion();

  const opcionesMenu = [
    { ruta: '/ventas', etiqueta: 'Punto de venta', icono: 'bi-cart3', roles: ['Cajero'] },
    {
      ruta: '/reportes',
      etiqueta: 'Reportes',
      icono: 'bi-file-earmark-bar-graph',
      roles: ['Administrador'],
    },
    {
      ruta: '/clientes',
      etiqueta: 'Clientes',
      icono: 'bi-people',
      roles: ['Administrador', 'Cajero'],
    },
    {
      ruta: '/productos',
      etiqueta: 'Productos',
      icono: 'bi-box-seam',
      roles: ['Administrador', 'Cajero'],
    },
    {
      ruta: '/categorias',
      etiqueta: 'Categorías',
      icono: 'bi-collection',
      roles: ['Administrador'],
    },
    {
      ruta: '/usuarios',
      etiqueta: 'Usuarios y accesos',
      icono: 'bi-person-badge',
      roles: ['Administrador'],
    },
    {
      ruta: '/historial',
      etiqueta: 'Historial de ventas',
      icono: 'bi-clock-history',
      roles: ['Cajero'],
    },
  ].filter((opcion) => opcion.roles.includes(usuario?.rol));

  return (
    <aside className="barra-lateral">
      {/* Brand Header */}
      <div className="barra-marca">
        <div className="d-flex align-items-center justify-content-center gap-2 mb-2">
          <i
            className="bi bi-basket2-fill"
            style={{ fontSize: '1.8rem', color: '#DCA349' }}
          ></i>
        </div>
        <h4>ALTOKE</h4>
        <div className="marca-subtitulo">MINIMARKET S.A.C.</div>
        <div
          style={{
            fontSize: '0.62rem',
            color: 'rgba(255,255,255,0.4)',
            marginTop: '4px',
          }}
        >
          SISTEMA DE PUNTO DE VENTA
        </div>
      </div>

      {/* Navigation List */}
      <ul className="barra-menu">
        {opcionesMenu.map((opcion) => {
          return (
            <li key={opcion.ruta}>
              <NavLink
                to={opcion.ruta}
                className={({ isActive }) =>
                  `nav-link w-100 text-start border-0 ${isActive ? 'active' : ''}`
                }
              >
                <i className={`bi ${opcion.icono}`} />
                <span>{opcion.etiqueta}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      {/* User Footer Profile */}
      <div className="barra-pie">
        <div className="ficha-usuario">
          <div className="avatar-circular">
            {(usuario?.nombres || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="datos-usuario">
            <div className="usuario-nombre" title={`${usuario?.nombres} ${usuario?.apellidos}`}>
              {usuario?.nombres} {usuario?.apellidos}
            </div>
            <div className="usuario-rol">{usuario?.rol || 'Usuario'}</div>
          </div>
        </div>
        <button
          className="boton-salir"
          onClick={() => solicitarAccion(cerrarSesion)}
          title="Cerrar sesión segura"
        >
          <i className="bi bi-box-arrow-right"></i>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
