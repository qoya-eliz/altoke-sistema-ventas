import { useContext, useEffect, useId } from 'react';
import { ContextoNavegacion } from '../contexto/almacen-navegacion.js';
export function useGuardiaNavegacion() {
  return useContext(ContextoNavegacion);
}
export function useCambiosSinGuardar(conCambios, etiqueta) {
  const id = useId();
  const { registrar } = useGuardiaNavegacion();
  useEffect(() => {
    registrar(id, conCambios, etiqueta);
    return () => registrar(id, false);
  }, [conCambios, id, etiqueta, registrar]);
}
