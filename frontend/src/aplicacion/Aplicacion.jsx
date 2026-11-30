import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAutenticacion } from '../ganchos/useAutenticacion.js';
import ProveedorNavegacion from '../contexto/ProveedorNavegacion.jsx';
import AccesibilidadModales from '../componentes/AccesibilidadModales.jsx';
import RutaProtegida from './RutaProtegida.jsx';
import DisposicionPrincipal from '../disposiciones/DisposicionPrincipal.jsx';
import { rutasAnteriores } from './rutas.configuracion.js';
const PaginaInicioSesion = lazy(() => import('../modulos/autenticacion/PaginaInicioSesion.jsx'));
const PaginaReportes = lazy(() => import('../modulos/reportes/PaginaReportes.jsx'));
const PaginaClientes = lazy(() => import('../modulos/clientes/PaginaClientes.jsx'));
const PaginaProductos = lazy(() => import('../modulos/productos/PaginaProductos.jsx'));
const PaginaCategorias = lazy(() => import('../modulos/categorias/PaginaCategorias.jsx'));
const PaginaUsuarios = lazy(() => import('../modulos/usuarios/PaginaUsuarios.jsx'));
const PaginaPuntoVenta = lazy(() => import('../modulos/ventas/paginas/PaginaPuntoVenta.jsx'));
const PaginaHistorialVentas = lazy(
  () => import('../modulos/ventas/paginas/PaginaHistorialVentas.jsx'),
);
function rutaInicial(rol) {
  return rol === 'Administrador' ? '/reportes' : '/ventas';
}
export default function Aplicacion() {
  const { usuario, cargando } = useAutenticacion();
  if (cargando) {
    return (
      
      <div
        className="min-vh-100 d-flex justify-content-center align-items-center"
        role="status"
      >
        Verificando sesión…
      </div>
    );
  }
  return (
    <ProveedorNavegacion>
      <AccesibilidadModales />
      <Suspense
        fallback={
          <div className="p-4" role="status">
            Cargando apartado…
          </div>
        }
      >
        <Routes>
          <Route
            path="/login"
            element={usuario ? <Navigate to={rutaInicial(usuario.rol)} replace /> : <PaginaInicioSesion />}
          />
          <Route element={<RutaProtegida />}>
            <Route element={<DisposicionPrincipal />}>
              <Route path="/clientes" element={<PaginaClientes key={usuario?.rol} />} />
              <Route path="/productos" element={<PaginaProductos key={usuario?.rol} />} />
              <Route element={<RutaProtegida roles={['Administrador']} />}>
                <Route path="/reportes" element={<PaginaReportes />} />
                <Route path="/categorias" element={<PaginaCategorias />} />
                <Route path="/usuarios" element={<PaginaUsuarios />} />
              </Route>
              <Route element={<RutaProtegida roles={['Cajero']} />}>
                <Route path="/ventas" element={<PaginaPuntoVenta />} />
                <Route path="/historial" element={<PaginaHistorialVentas />} />
              </Route>
            </Route>
          </Route>
          {Object.entries(rutasAnteriores).map(([rutaAnterior, rutaDestino]) => (
            <Route key={rutaAnterior} path={rutaAnterior} element={<Navigate to={rutaDestino} replace />} />
          ))}
          <Route
            path="*"
            element={<Navigate to={usuario ? rutaInicial(usuario.rol) : '/login'} replace />}
          />
        </Routes>
      </Suspense>
    </ProveedorNavegacion>
  );
}
