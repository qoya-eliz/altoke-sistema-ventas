import apiCategorias from './categorias.api.js';
import { useGuardiaNavegacion, useCambiosSinGuardar } from '../../ganchos/useCambiosSinGuardar.js';
import { useState, useEffect, useRef } from 'react';

export default function useCategorias() {
  const [categorias, fijarCategorias] = useState([]);
  const [metricas, fijarMetricas] = useState({
    total_familias: 0,
    categorias_activas: 0,
    categoria_mas_vendida: '—',
  });

  // Filtros
  const [busqueda, fijarBusqueda] = useState('');
  const [filtroEstado, fijarFiltroEstado] = useState('');
  const [cargando, fijarCargando] = useState(false);

  // Modales
  const [mostrarRegistro, fijarMostrarRegistro] = useState(false);
  const [mostrarEdicion, fijarMostrarEdicion] = useState(false);
  const [categoriaEnEdicion, fijarCategoriaEnEdicion] = useState(null);

  // Formulario Crear
  const [formularioRegistro, fijarFormularioRegistro] = useState({
    nombre: '',
    descripcion: '',
  });

  // Formulario Editar
  const [formularioEdicion, fijarFormularioEdicion] = useState({
    nombre: '',
    descripcion: '',
    estado: true,
  });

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

  async function cargarDatos(criterios = { busqueda: busqueda, estado: filtroEstado }) {
    fijarCargando(true);
    fijarErrorCarga('');
    try {
      const parametros = new URLSearchParams();
      if (criterios.busqueda) {
        parametros.append('busqueda', criterios.busqueda);
      }
      if (criterios.estado !== '') {
        parametros.append('estado', criterios.estado);
      }

      const [respuestaLista, respuestaMetricas] = await Promise.all([
        apiCategorias.listar(`?${parametros}`),
        apiCategorias.metricas(),
      ]);

      fijarCategorias(respuestaLista.data?.datos || []);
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

  const enviarRegistro = async (e) => {
    e.preventDefault();
    fijarErrorModal('');
    if (guardandoRef.current) {
      return;
    }
    guardandoRef.current = true;
    fijarGuardando(true);
    try {
      await apiCategorias.crear(formularioRegistro);
      fijarMostrarRegistro(false);
      fijarFormularioRegistro({ nombre: '', descripcion: '' });
      mostrarExito('¡Familia / Categoría registrada exitosamente!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al registrar categoría.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  const abrirEdicion = (categoriaElegida) => {
    fijarCategoriaEnEdicion(categoriaElegida);
    fijarFormularioEdicion({
      nombre: categoriaElegida.nombre,
      descripcion: categoriaElegida.descripcion || '',
      estado: Boolean(categoriaElegida.estado),
    });
    fijarEdicionInicial({
      nombre: categoriaElegida.nombre,
      descripcion: categoriaElegida.descripcion || '',
      estado: Boolean(categoriaElegida.estado),
    });
    fijarErrorModal('');
    fijarMostrarEdicion(true);
  };

  const enviarEdicion = async (e, confirmado = false) => {
    e.preventDefault();
    if (!confirmado && categoriaEnEdicion?.estado && !formularioEdicion.estado) {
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
      await apiCategorias.actualizar(
        categoriaEnEdicion.id_categoria,
        formularioEdicion,
      );
      fijarMostrarEdicion(false);
      mostrarExito('¡Categoría actualizada exitosamente!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al actualizar categoría.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  const ultimoIndice = paginaActual * registrosPorPagina;
  const primerIndice = ultimoIndice - registrosPorPagina;
  const categoriasPagina = categorias.slice(primerIndice, ultimoIndice);
  const totalPaginas = Math.ceil(categorias.length / registrosPorPagina) || 1;

  useEffect(() => {
    // Cancela el inicio pendiente si React desmonta la vista (incluido StrictMode).
    let activo = true;
    queueMicrotask(() => {
      if (!activo) {
        return;
      }
      cargarDatos();
    });
    return () => {
      activo = false;
    };
  }, []);

  return {
    categorias,
    metricas,
    busqueda,
    fijarBusqueda,
    filtroEstado,
    fijarFiltroEstado,
    cargando,
    mostrarRegistro,
    fijarMostrarRegistro,
    mostrarEdicion,
    fijarMostrarEdicion,
    categoriaEnEdicion,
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
    categoriasPagina,
    totalPaginas,
  };
}
