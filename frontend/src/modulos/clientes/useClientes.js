import { obtenerCatalogos } from '../../api/catalogos.api.js';
import apiClientes from './clientes.api.js';
import { useGuardiaNavegacion, useCambiosSinGuardar } from '../../ganchos/useCambiosSinGuardar.js';
import { useState, useEffect, useRef, useEffectEvent } from 'react';

import { useAutenticacion } from '../../ganchos/useAutenticacion.js';
export default function useClientes() {
  const { usuario } = useAutenticacion();
  const esAdministrador = usuario?.rol === 'Administrador';
  const [clientes, fijarClientes] = useState([]);
  const [metricas, fijarMetricas] = useState({
    total_clientes: 0,
    clientes_activos: 0,
    clientes_genericos: 0,
  });
  const [tiposDocumento, fijarTiposDocumento] = useState([]);

  // Filtros
  const [busqueda, fijarBusqueda] = useState('');
  const [idTipoDocumento, fijarIdTipoDocumento] = useState('');
  const [filtroEstado, fijarFiltroEstado] = useState('');
  const [cargando, fijarCargando] = useState(false);

  // Modales
  const [mostrarRegistro, fijarMostrarRegistro] = useState(false);
  const [mostrarEdicion, fijarMostrarEdicion] = useState(false);
  const [clienteEnEdicion, fijarClienteEnEdicion] = useState(null);

  // Formulario Nuevo Cliente
  const [formularioRegistro, fijarFormularioRegistro] = useState({
    id_tipo_documento: '1',
    numero_documento: '',
    nombre_razon_social: '',
  });

  // Formulario Editar Cliente
  const [formularioEdicion, fijarFormularioEdicion] = useState({
    nombre_razon_social: '',
    estado: true,
  });

  // Notificaciones y errores
  const { solicitarAccion } = useGuardiaNavegacion();
  const [registroInicial, fijarRegistroInicial] = useState(formularioRegistro);
  const [edicionInicial, fijarEdicionInicial] = useState(formularioEdicion);
  useCambiosSinGuardar(
    mostrarRegistro && JSON.stringify(formularioRegistro) !== JSON.stringify(registroInicial),
    'Formulario de registro',
  );
  useCambiosSinGuardar(
    mostrarEdicion && JSON.stringify(formularioEdicion) !== JSON.stringify(edicionInicial),
    'Formulario de edición',
  );

  const [errorModal, fijarErrorModal] = useState('');
  const [avisoExito, fijarAvisoExito] = useState('');
  const [errorCarga, fijarErrorCarga] = useState('');
  const [guardando, fijarGuardando] = useState(false);
  const guardandoRef = useRef(false);
  const [confirmarInactivacion, fijarConfirmarInactivacion] = useState(false);

  // Paginación
  const [paginaActual, fijarPaginaActual] = useState(1);
  const registrosPorPagina = 8;

  async function cargarTiposDocumento() {
    try {
      const resp = await obtenerCatalogos();
      fijarTiposDocumento(resp.data?.datos?.tipos_documento || []);
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudieron cargar los datos.');
    }
  }

  async function cargarDatos(
    criterios = { busqueda: busqueda, id_tipo_documento: idTipoDocumento, estado: filtroEstado },
  ) {
    fijarCargando(true);
    fijarErrorCarga('');
    try {
      const parametros = new URLSearchParams();
      if (criterios.busqueda) {
        parametros.append('busqueda', criterios.busqueda);
      }
      if (criterios.id_tipo_documento) {
        parametros.append('id_tipo_documento', criterios.id_tipo_documento);
      }
      if (criterios.estado !== '') {
        parametros.append('estado', criterios.estado);
      }

      const [respuestaLista, respuestaMetricas] = await Promise.all([
        apiClientes.listar(`?${parametros}`),
        esAdministrador ? apiClientes.metricas() : Promise.resolve({ data: { datos: {} } }),
      ]);

      fijarClientes(respuestaLista.data?.datos || []);
      fijarMetricas(respuestaMetricas.data?.datos || {});
      fijarPaginaActual(1);
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudieron cargar los registros.');
    } finally {
      fijarCargando(false);
    }
  }

  const mostrarExito = (mensajeBase) => {
    fijarAvisoExito(mensajeBase);
  };

  // Crear Cliente
  const enviarRegistro = async (e) => {
    e.preventDefault();
    if (!esAdministrador) {
      return;
    }
    fijarErrorModal('');
    if (guardandoRef.current) {
      return;
    }
    guardandoRef.current = true;
    fijarGuardando(true);
    try {
      await apiClientes.crear(formularioRegistro);
      fijarMostrarRegistro(false);
      fijarFormularioRegistro({
        id_tipo_documento: '1',
        numero_documento: '',
        nombre_razon_social: '',
      });
      mostrarExito('¡Cliente registrado exitosamente en la base de datos!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al registrar cliente.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  // Abrir Modal Editar
  const abrirEdicion = (cliente) => {
    fijarClienteEnEdicion(cliente);
    fijarFormularioEdicion({
      nombre_razon_social: cliente.nombre_razon_social,
      estado: Boolean(cliente.estado),
    });
    fijarEdicionInicial({
      nombre_razon_social: cliente.nombre_razon_social,
      estado: Boolean(cliente.estado),
    });
    fijarErrorModal('');
    fijarMostrarEdicion(true);
  };

  // Guardar Edición
  const enviarEdicion = async (e, confirmado = false) => {
    e.preventDefault();
    if (!confirmado && clienteEnEdicion?.estado && !formularioEdicion.estado) {
      fijarConfirmarInactivacion(true);
      return;
    }
    fijarErrorModal('');
    if (guardandoRef.current) {
      return;
    }
    guardandoRef.current = true;
    fijarGuardando(true);
    try {
      await apiClientes.actualizar(clienteEnEdicion.id_cliente, formularioEdicion);
      fijarMostrarEdicion(false);
      mostrarExito('¡Datos del cliente actualizados exitosamente!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al actualizar cliente.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  // Paginación
  const ultimoIndice = paginaActual * registrosPorPagina;
  const primerIndice = ultimoIndice - registrosPorPagina;
  const clientesPagina = clientes.slice(primerIndice, ultimoIndice);
  const totalPaginas = Math.ceil(clientes.length / registrosPorPagina) || 1;

  const cargarInicial = useEffectEvent(() => {
    cargarTiposDocumento();
    cargarDatos();
  });

  useEffect(() => {
    // Cancela el inicio pendiente si React desmonta la vista (incluido StrictMode).
    let activo = true;
    queueMicrotask(() => {
      if (!activo) {
        return;
      }
      cargarInicial();
    });
    return () => {
      activo = false;
    };
  }, []);

  return {
    esAdministrador,
    clientes,
    metricas,
    tiposDocumento,
    busqueda,
    fijarBusqueda,
    idTipoDocumento,
    fijarIdTipoDocumento,
    filtroEstado,
    fijarFiltroEstado,
    cargando,
    mostrarRegistro,
    fijarMostrarRegistro,
    mostrarEdicion,
    fijarMostrarEdicion,
    clienteEnEdicion,
    formularioRegistro,
    fijarFormularioRegistro,
    formularioEdicion,
    fijarFormularioEdicion,
    solicitarAccion,
    registroInicial,
    fijarRegistroInicial,
    edicionInicial,
    errorModal,
    fijarErrorModal,
    avisoExito,
    fijarAvisoExito,
    errorCarga,
    guardando,
    confirmarInactivacion,
    fijarConfirmarInactivacion,
    paginaActual,
    fijarPaginaActual,
    cargarDatos,
    enviarRegistro,
    abrirEdicion,
    enviarEdicion,
    clientesPagina,
    totalPaginas,
  };
}
