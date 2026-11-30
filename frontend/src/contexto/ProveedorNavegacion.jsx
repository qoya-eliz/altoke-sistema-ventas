import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { ContextoNavegacion } from './almacen-navegacion.js';
import DialogoConfirmacion from '../componentes/DialogoConfirmacion.jsx';

export default function ProveedorNavegacion({ children }) {
  const entradas = useRef(new Map());
  const [cobroPendiente, fijarCobroPendiente] = useState(false);
  const [accionPendiente, fijarAccionPendiente] = useState(null);
  const registrar = useCallback((id, conCambios, etiqueta) => {
    if (conCambios) {
      entradas.current.set(id, etiqueta);
    } else {
      entradas.current.delete(id);
    }
  }, []);
  const debeBloquear = useCallback(({ currentLocation: ubicacionActual, nextLocation: siguienteUbicacion }) => {
    const bloquea =
      entradas.current.size > 0 && ubicacionActual.pathname !== siguienteUbicacion.pathname;
    if (bloquea) {
      fijarCobroPendiente(
        [...entradas.current.values()].includes('Cobro pendiente de confirmación'),
      );
    }
    return bloquea;
  }, []);
  const bloqueador = useBlocker(debeBloquear);
  const solicitarAccion = useCallback((accion, cambiosLocales = null) => {
    const requiereConfirmar = cambiosLocales ?? entradas.current.size > 0;
    if (requiereConfirmar) {
      fijarCobroPendiente(
        cambiosLocales === null &&
          [...entradas.current.values()].includes('Cobro pendiente de confirmación'),
      );
      fijarAccionPendiente(() => accion);
    } else {
      accion();
    }
  }, []);
  useEffect(() => {
    const alSalir = (evento) => {
      if (entradas.current.size) {
        evento.preventDefault();
        evento.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', alSalir);
    return () => window.removeEventListener('beforeunload', alSalir);
  }, []);

  function cancelar() {
    fijarAccionPendiente(null);
    if (bloqueador.state === 'blocked') {
      bloqueador.reset();
    }
  }

  function descartar() {
    if (cobroPendiente) {
      cancelar();
      return;
    }
    const accion = accionPendiente;
    fijarAccionPendiente(null);
    if (bloqueador.state === 'blocked') {
      entradas.current.clear();
      bloqueador.proceed();
    } else {
      accion?.();
    }
  }
  return (
    <ContextoNavegacion.Provider value={{ registrar, solicitarAccion }}>
      {children}
      <DialogoConfirmacion
        variante={cobroPendiente ? 'warning' : 'plain'}
        estaAbierto={!!accionPendiente || bloqueador.state === 'blocked'}
        titulo={cobroPendiente ? 'Cobro pendiente de confirmación' : 'Cambios sin guardar'}
        textoCancelar="Seguir editando"
        textoConfirmar={cobroPendiente ? 'Volver a la venta' : 'Salir sin guardar'}
        alCancelar={cancelar}
        alConfirmar={descartar}
      >
        {cobroPendiente
          ? 'Reintenta la misma venta para conocer su resultado antes de salir. Así se evita repetir un cobro.'
          : '¿Salir sin guardar los cambios?'}
      </DialogoConfirmacion>
    </ContextoNavegacion.Provider>
  );
}
