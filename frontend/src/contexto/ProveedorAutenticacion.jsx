import apiAutenticacion from '../modulos/autenticacion/autenticacion.api.js';
import { useState, useEffect, useCallback } from 'react';

import { ContextoAutenticacion } from './almacen-autenticacion.js';
export function ProveedorAutenticacion({ children }) {
  const [usuario, fijarUsuario] = useState(null);
  const [cargando, fijarCargando] = useState(true);
  const cerrarSesion = useCallback(() => {
    localStorage.removeItem('altoke_token');
    localStorage.removeItem('altoke_usuario');
    fijarUsuario(null);
  }, []);
  useEffect(() => {
    let montado = true;
    const recargarSesion = async () => {
      if (!localStorage.getItem('altoke_token')) {
        if (montado) {
          fijarUsuario(null);
          fijarCargando(false);
        }
        return;
      }
      try {
        const resp = await apiAutenticacion.perfil();
        if (montado) {
          fijarUsuario(resp.data.datos);
        }
      } catch {
        if (montado) {
          cerrarSesion();
        }
      } finally {
        if (montado) {
          fijarCargando(false);
        }
      }
    };
    recargarSesion();
    window.addEventListener('altoke:sesion-vencida', cerrarSesion);
    window.addEventListener('altoke:actualizar-rol', recargarSesion);
    const sincronizar = (e) => {
      if (e.key === 'altoke_token') {
        recargarSesion();
      }
    };
    window.addEventListener('storage', sincronizar);
    return () => {
      montado = false;
      window.removeEventListener('altoke:sesion-vencida', cerrarSesion);
      window.removeEventListener('altoke:actualizar-rol', recargarSesion);
      window.removeEventListener('storage', sincronizar);
    };
  }, [cerrarSesion]);
  const iniciarSesion = async (nom_usuario, contrasena) => {
    const resp = await apiAutenticacion.iniciarSesion({ nom_usuario, contrasena });
    if (
      !resp.data?.datos?.token ||
      !['Administrador', 'Cajero'].includes(resp.data.datos.usuario?.rol)
    ) {
      throw new Error('Respuesta de autenticación inválida.');
    }
    localStorage.setItem('altoke_token', resp.data.datos.token);
    fijarUsuario(resp.data.datos.usuario);
    return resp.data.datos.usuario;
  };
  return (
    <ContextoAutenticacion.Provider
      value={{ usuario, cargando, iniciarSesion, cerrarSesion, autenticado: !!usuario }}
    >
      {children}
    </ContextoAutenticacion.Provider>
  );
}
