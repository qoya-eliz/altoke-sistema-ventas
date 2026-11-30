import { StrictMode } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './estilos/tema.css';
import Aplicacion from './aplicacion/Aplicacion.jsx';
import { ProveedorAutenticacion } from './contexto/ProveedorAutenticacion.jsx';

const router = createBrowserRouter([{ path: '*', element: <Aplicacion /> }]);
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ProveedorAutenticacion>
      <RouterProvider router={router} />
    </ProveedorAutenticacion>
  </StrictMode>,
);
