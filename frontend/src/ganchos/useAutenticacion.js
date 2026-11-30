import { useContext } from 'react';
import { ContextoAutenticacion } from '../contexto/almacen-autenticacion.js';
export function useAutenticacion() {
  const valor = useContext(ContextoAutenticacion);
  if (!valor) {
    throw new Error('useAuth requiere AuthProvider.');
  }
  return valor;
}
