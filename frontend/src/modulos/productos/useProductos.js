import { LIMITES } from '../../utilidades/comunes/catalogo-validaciones.js';
import apiCategorias from '../categorias/categorias.api.js';
import apiProductos from './productos.api.js';
import { useGuardiaNavegacion, useCambiosSinGuardar } from '../../ganchos/useCambiosSinGuardar.js';
import { useState, useEffect, useRef, useEffectEvent } from 'react';

import { useAutenticacion } from '../../ganchos/useAutenticacion.js';
export default function useProductos() {
  const { usuario } = useAutenticacion();
  const esAdministrador = usuario?.rol === 'Administrador';
  const [productos, fijarProductos] = useState([]);
  const [metricas, fijarMetricas] = useState({
    total_productos: 0,
    stock_bajo: 0,
    categorias_activas: 0,
  });
  const [categorias, fijarCategorias] = useState([]);

  // Filtros
  const [busqueda, fijarBusqueda] = useState('');
  const [idCategoria, fijarIdCategoria] = useState('');
  const [alertaStock, fijarAlertaStock] = useState('');
  const [filtroEstado, fijarFiltroEstado] = useState('');
  const [cargando, fijarCargando] = useState(false);

  // Modales
  const [mostrarRegistro, fijarMostrarRegistro] = useState(false);
  const [mostrarEdicion, fijarMostrarEdicion] = useState(false);
  const [productoEnEdicion, fijarProductoEnEdicion] = useState(null);

  // Formulario Crear
  const [formularioRegistro, fijarFormularioRegistro] = useState({
    codigo_barras: '',
    nombre: '',
    id_categoria: '',
    precio_venta: '',
    stock: '',
    stock_minimo: LIMITES.stock_minimo_predeterminado,
    descripcion: '',
  });

  // Formulario Editar
  const [formularioEdicion, fijarFormularioEdicion] = useState({
    codigo_barras: '',
    nombre: '',
    id_categoria: '',
    precio_venta: '',
    stock: '',
    stock_minimo: LIMITES.stock_minimo_predeterminado,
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

  async function cargarCategorias() {
    try {
      const resp = await apiCategorias.listar();
      // Los combos muestran solo categorías activas.
      const listaCategorias = (resp.data?.datos || []).filter((categoria) => categoria.estado);
      fijarCategorias(listaCategorias);
      if (listaCategorias.length > 0) {
        fijarFormularioRegistro((valorPrevio) =>
          valorPrevio.id_categoria ? valorPrevio : { ...valorPrevio, id_categoria: listaCategorias[0].id_categoria },
        );
      }
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudieron cargar los datos.');
    }
  }

  async function cargarDatos(
    criterios = {
      busqueda: busqueda,
      id_categoria: idCategoria,
      alerta_stock: alertaStock,
      estado: filtroEstado,
    },
  ) {
    fijarCargando(true);
    fijarErrorCarga('');
    try {
      const parametros = new URLSearchParams();
      if (criterios.busqueda) {
        parametros.append('busqueda', criterios.busqueda);
      }
      if (criterios.id_categoria) {
        parametros.append('id_categoria', criterios.id_categoria);
      }
      if (criterios.alerta_stock) {
        parametros.append('alerta_stock', criterios.alerta_stock);
      }
      if (criterios.estado !== '') {
        parametros.append('estado', criterios.estado);
      }

      const [respuestaLista, respuestaMetricas] = await Promise.all([
        apiProductos.listar(`?${parametros}`),
        esAdministrador ? apiProductos.metricas() : Promise.resolve({ data: { datos: {} } }),
      ]);

      fijarProductos(respuestaLista.data?.datos || []);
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
      await apiProductos.crear(formularioRegistro);
      fijarMostrarRegistro(false);
      fijarFormularioRegistro({
        codigo_barras: '',
        nombre: '',
        id_categoria: categorias[0]?.id_categoria || '',
        precio_venta: '',
        stock: '',
        stock_minimo: LIMITES.stock_minimo_predeterminado,
        descripcion: '',
      });
      mostrarExito('¡Producto registrado exitosamente en el catálogo!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al registrar producto.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  const abrirEdicion = async (producto) => {
    // El servidor indica si el producto ya tiene ventas.
    try {
      const resp = await apiProductos.obtener(producto.id_producto);
      fijarProductoEnEdicion({ ...producto, tieneVentas: resp.data.datos.tieneVentas });
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudo abrir el producto.');
      return;
    }
    fijarFormularioEdicion({
      codigo_barras: producto.codigo_barras,
      nombre: producto.nombre,
      id_categoria: categorias.some((c) => c.id_categoria === producto.id_categoria) ? producto.id_categoria : '',
      precio_venta: producto.precio_venta,
      stock: producto.stock,
      stock_original: producto.stock,
      stock_minimo: producto.stock_minimo,
      descripcion: producto.descripcion || '',
      estado: Boolean(producto.estado),
    });
    fijarEdicionInicial({
      codigo_barras: producto.codigo_barras,
      nombre: producto.nombre,
      id_categoria: categorias.some((c) => c.id_categoria === producto.id_categoria) ? producto.id_categoria : '',
      precio_venta: producto.precio_venta,
      stock: producto.stock,
      stock_original: producto.stock,
      stock_minimo: producto.stock_minimo,
      descripcion: producto.descripcion || '',
      estado: Boolean(producto.estado),
    });
    fijarErrorModal('');
    fijarMostrarEdicion(true);
  };

  const enviarEdicion = async (e, confirmado = false) => {
    e.preventDefault();
    if (!confirmado && productoEnEdicion?.estado && !formularioEdicion.estado) {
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
      await apiProductos.actualizar(
        productoEnEdicion.id_producto,
        formularioEdicion,
      );
      fijarMostrarEdicion(false);
      mostrarExito('¡Producto actualizado exitosamente!');
      cargarDatos();
    } catch (err) {
      fijarErrorModal(err.message || 'Error al actualizar producto.');
    } finally {
      guardandoRef.current = false;
      fijarGuardando(false);
    }
  };

  const ultimoIndice = paginaActual * registrosPorPagina;
  const primerIndice = ultimoIndice - registrosPorPagina;
  const productosPagina = productos.slice(primerIndice, ultimoIndice);
  const totalPaginas = Math.ceil(productos.length / registrosPorPagina) || 1;

  const cargarInicial = useEffectEvent(() => {
    cargarCategorias();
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
    filtroEstado,
    fijarFiltroEstado,
    esAdministrador,
    productos,
    metricas,
    categorias,
    busqueda,
    fijarBusqueda,
    idCategoria,
    fijarIdCategoria,
    alertaStock,
    fijarAlertaStock,
    cargando,
    mostrarRegistro,
    fijarMostrarRegistro,
    mostrarEdicion,
    fijarMostrarEdicion,
    productoEnEdicion,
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
    productosPagina,
    totalPaginas,
  };
}
