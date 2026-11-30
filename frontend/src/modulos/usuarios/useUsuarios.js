import { obtenerCatalogos } from '../../api/catalogos.api.js';
import apiUsuarios from './usuarios.api.js';
import { useGuardiaNavegacion, useCambiosSinGuardar } from '../../ganchos/useCambiosSinGuardar.js';
import { useState, useEffect, useRef } from 'react';

export default function useUsuarios() {
  const [usuarios, fijarUsuarios] = useState([]);
  const [metricas, fijarMetricas] = useState({
    total_usuarios: 0,
    personal_activo: 0,
    roles_configurados: 0,
  });
  const [roles, fijarRoles] = useState([]);
  const [tiposDocumento, fijarTiposDocumento] = useState([]);

  // Filtros
  const [busqueda, fijarBusqueda] = useState('');
  const [idRol, fijarIdRol] = useState('');
  const [filtroEstado, fijarFiltroEstado] = useState('');
  const [cargando, fijarCargando] = useState(false);

  // Modales
  const [mostrarRegistro, fijarMostrarRegistro] = useState(false);
  const [mostrarEdicion, fijarMostrarEdicion] = useState(false);
  const [usuarioEnEdicion, fijarUsuarioEnEdicion] = useState(null);

  // Formulario Crear
  const [formularioRegistro, fijarFormularioRegistro] = useState({
    id_rol: '2', // Cajero por defecto
    id_tipo_documento: '1', // DNI
    numero_documento: '',
    nombres: '',
    apellidos: '',
    contrasena: '',
  });
  const [verContrasenaRegistro, fijarVerContrasenaRegistro] = useState(false);

  // Formulario Editar
  const [formularioEdicion, fijarFormularioEdicion] = useState({
    id_rol: '',
    nombres: '',
    apellidos: '',
    contrasena: '',
    estado: true,
  });
  const [verContrasenaEdicion, fijarVerContrasenaEdicion] = useState(false);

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

  async function cargarCatalogos() {
    try {
      const resp = await obtenerCatalogos();
      fijarRoles(resp.data?.datos?.roles || []);
      fijarTiposDocumento(resp.data?.datos?.tipos_documento || []);
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudieron cargar los datos.');
    }
  }

  async function cargarDatos(
    criterios = { busqueda: busqueda, id_rol: idRol, estado: filtroEstado },
  ) {
    fijarCargando(true);
    fijarErrorCarga('');
    try {
      const parametros = new URLSearchParams();
      if (criterios.busqueda) {
        parametros.append('busqueda', criterios.busqueda);
      }
      if (criterios.id_rol) {
        parametros.append('id_rol', criterios.id_rol);
      }
      if (criterios.estado !== '') {
        parametros.append('estado', criterios.estado);
      }

      const [respuestaLista, respuestaMetricas] = await Promise.all([
        apiUsuarios.listar(`?${parametros}`),
        apiUsuarios.metricas(),
      ]);

      fijarUsuarios(respuestaLista.data?.datos || []);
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

  // Previsualización reactiva de nombre de usuario: primera letra del nombre + apellido paterno
  const previsualizarUsuario = (nombres, apellidos) => {
    if (!nombres && !apellidos) {
      return 'automático';
    }
    const limpiarCadena = (s) =>
      (s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');

    const primeraLetra = limpiarCadena(nombres).charAt(0) || '';
    const primerApellido = limpiarCadena((apellidos || '').split(' ')[0]) || '';
    return primeraLetra && primerApellido ? `${primeraLetra}${primerApellido}` : 'automático';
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
      const registrado = await apiUsuarios.crear(formularioRegistro);
      fijarMostrarRegistro(false);
      fijarFormularioRegistro({
        id_rol: '2',
        id_tipo_documento: '1',
        numero_documento: '',
        nombres: '',
        apellidos: '',
        contrasena: '',
      });
      mostrarExito(
        `Usuario registrado correctamente. Nombre de usuario: ${registrado.data.datos.nom_usuario}`,
      );
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al registrar usuario.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  const abrirEdicion = (usuario) => {
    fijarUsuarioEnEdicion(usuario);
    fijarFormularioEdicion({
      id_rol: usuario.id_rol,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      contrasena: '',
      estado: Boolean(usuario.estado),
    });
    fijarEdicionInicial({
      id_rol: usuario.id_rol,
      nombres: usuario.nombres,
      apellidos: usuario.apellidos,
      contrasena: '',
      estado: Boolean(usuario.estado),
    });
    fijarErrorModal('');
    fijarMostrarEdicion(true);
  };

  const enviarEdicion = async (e, confirmado = false) => {
    e.preventDefault();
    if (
      !confirmado &&
      ((usuarioEnEdicion?.estado && !formularioEdicion.estado) ||
        String(formularioEdicion.id_rol) !== String(usuarioEnEdicion?.id_rol))
    ) {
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
      await apiUsuarios.actualizar(usuarioEnEdicion.id_usuario, formularioEdicion);
      fijarMostrarEdicion(false);
      mostrarExito('¡Datos y estado de usuario actualizados exitosamente!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al actualizar usuario.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  const ultimoIndice = paginaActual * registrosPorPagina;
  const primerIndice = ultimoIndice - registrosPorPagina;
  const usuariosPagina = usuarios.slice(primerIndice, ultimoIndice);
  const totalPaginas = Math.ceil(usuarios.length / registrosPorPagina) || 1;

  useEffect(() => {
    // Cancela el inicio pendiente si React desmonta la vista (incluido StrictMode).
    let activo = true;
    queueMicrotask(() => {
      if (!activo) {
        return;
      }
      cargarCatalogos();
      cargarDatos();
    });
    return () => {
      activo = false;
    };
  }, []);

  return {
    usuarios,
    metricas,
    roles,
    tiposDocumento,
    busqueda,
    fijarBusqueda,
    idRol,
    fijarIdRol,
    filtroEstado,
    fijarFiltroEstado,
    cargando,
    mostrarRegistro,
    fijarMostrarRegistro,
    mostrarEdicion,
    fijarMostrarEdicion,
    usuarioEnEdicion,
    formularioRegistro,
    fijarFormularioRegistro,
    verContrasenaRegistro,
    fijarVerContrasenaRegistro,
    formularioEdicion,
    fijarFormularioEdicion,
    verContrasenaEdicion,
    fijarVerContrasenaEdicion,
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
    previsualizarUsuario,
    enviarRegistro,
    abrirEdicion,
    enviarEdicion,
    usuariosPagina,
    totalPaginas,
  };
}
