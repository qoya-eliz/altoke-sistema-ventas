import { useRef, useState } from 'react';

// Controla el flujo de eliminación física de un registro:
// 1. Se solicita la eliminación y se muestra la confirmación.
// 2. Al confirmar, se llama al backend (DELETE).
// 3. Si el registro tiene dependencias, el backend lo rechaza y se muestra el motivo.
export default function useEliminacionFisica({ eliminar, alEliminar }) {
  const [registroSeleccionado, fijarRegistroSeleccionado] = useState(null);
  const [mensajeBloqueo, fijarMensajeBloqueo] = useState('');
  const [procesando, fijarProcesando] = useState(false);
  const procesandoRef = useRef(false);

  const solicitarEliminacion = (registro) => {
    fijarMensajeBloqueo('');
    fijarRegistroSeleccionado(registro);
  };

  const cancelarEliminacion = () => {
    if (!procesandoRef.current) {
      fijarRegistroSeleccionado(null);
    }
  };

  const confirmarEliminacion = async () => {
    if (procesandoRef.current || !registroSeleccionado) {
      return;
    }
    procesandoRef.current = true;
    fijarProcesando(true);
    try {
      const respuesta = await eliminar(registroSeleccionado.id);
      fijarRegistroSeleccionado(null);
      alEliminar(respuesta.data?.mensaje || 'Registro eliminado definitivamente.');
    } catch (error) {
      fijarRegistroSeleccionado(null);
      fijarMensajeBloqueo(error.message || 'No se pudo eliminar el registro.');
    } finally {
      procesandoRef.current = false;
      fijarProcesando(false);
    }
  };

  const cerrarBloqueo = () => fijarMensajeBloqueo('');

  return {
    registroSeleccionado,
    mensajeBloqueo,
    procesando,
    solicitarEliminacion,
    cancelarEliminacion,
    confirmarEliminacion,
    cerrarBloqueo,
  };
}
