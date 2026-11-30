import { useEffect, useRef, useState } from 'react';
import { hoyEnLima } from '../../utilidades/comunes/catalogo-validaciones.js';
import { INDICADORES, MENSAJES_INDICADORES } from '../../utilidades/comunes/tipos-reporte.js';
import { guardarArchivo } from '../../api/clienteHttp.js';
import apiCategorias from '../categorias/categorias.api.js';
import apiReportes from './reportes.api.js';
import {
  errorDeFechas,
  errorDeIndicador,
  filtrosIniciales,
  parametrosIndicadores,
} from './configuracionReportes.js';

// Quita los filtros vacíos antes de enviarlos al backend.
const limpiar = (filtros) =>
  Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor !== '' && valor != null));

const TODOS_INCLUIDOS = Object.fromEntries(INDICADORES.map((i) => [i.id, true]));

export default function useReportes() {
  const [tipo, fijarTipo] = useState('comprobantes');
  const [pestana, fijarPestana] = useState('ta');
  const [incluidos, fijarIncluidos] = useState(TODOS_INCLUIDOS);
  const [filtrosPorTipo, fijarFiltrosPorTipo] = useState(filtrosIniciales);
  const [reporte, fijarReporte] = useState(null);
  // Listas que envía el servidor para los filtros de cada indicador.
  const [opciones, fijarOpciones] = useState({});
  const [cargando, fijarCargando] = useState(false);
  const [errorServidor, fijarErrorServidor] = useState('');
  const [avisoExportacion, fijarAvisoExportacion] = useState('');
  const [exportando, fijarExportando] = useState(false);
  const [categorias, fijarCategorias] = useState([]);
  const consultaRef = useRef(null);

  const porPestana = tipo === 'indicadores';
  const filtros = porPestana ? filtrosPorTipo.indicadores[pestana] : filtrosPorTipo[tipo];
  const errorFiltros = porPestana ? errorDeIndicador(pestana, filtros) : errorDeFechas(filtros);
  // La vista previa de indicadores consulta solo la pestaña activa.
  const consulta = new URLSearchParams(
    limpiar(porPestana ? parametrosIndicadores(filtrosPorTipo.indicadores, [pestana]) : filtros),
  ).toString();

  // Al cambiar de reporte o pestaña se quita el aviso.
  const cambiarTipo = (valor) => {
    fijarAvisoExportacion('');
    fijarTipo(valor);
  };
  const cambiarPestana = (valor) => {
    fijarAvisoExportacion('');
    fijarPestana(valor);
  };

  // En indicadores solo cambia el grupo de la pestaña activa.
  const guardarFiltros = (obtener) => {
    fijarAvisoExportacion('');
    fijarFiltrosPorTipo((anteriores) => {
      if (!porPestana) {
        return { ...anteriores, [tipo]: obtener(anteriores[tipo], filtrosIniciales()[tipo]) };
      }
      const grupo = obtener(anteriores.indicadores[pestana], filtrosIniciales().indicadores[pestana]);
      return { ...anteriores, indicadores: { ...anteriores.indicadores, [pestana]: grupo } };
    });
  };

  const cambiarFiltros = (valores) => guardarFiltros((actuales) => ({ ...actuales, ...valores }));

  const cambiarFiltro = (clave, valor) => cambiarFiltros({ [clave]: valor });

  const restablecerFiltros = () => guardarFiltros((actuales, iniciales) => iniciales);

  const alternarIncluido = (id) => {
    fijarAvisoExportacion('');
    fijarIncluidos((anteriores) => ({ ...anteriores, [id]: !anteriores[id] }));
  };

  // Categorías para el filtro de Ingresos por producto.
  useEffect(() => {
    apiCategorias
      .listar('')
      .then((respuesta) => fijarCategorias((respuesta.data?.datos || []).filter((categoria) => categoria.estado)))
      .catch(() => fijarCategorias([]));
  }, []);

  // Actualiza la vista previa en tiempo real cuando cambia el tipo o un filtro.
  useEffect(() => {
    if (errorFiltros) {
      consultaRef.current?.abort();
      return undefined;
    }
    const espera = setTimeout(async () => {
      consultaRef.current?.abort();
      const controlador = new AbortController();
      consultaRef.current = controlador;
      fijarCargando(true);
      fijarErrorServidor('');
      try {
        const respuesta = await apiReportes.generar(tipo, consulta, { signal: controlador.signal });
        const datos = respuesta.data?.datos || null;
        fijarReporte(datos);
        const nuevas = (datos?.secciones || []).filter((s) => s.opciones).map((s) => [s.id, s.opciones]);
        if (nuevas.length) {
          fijarOpciones((anteriores) => ({ ...anteriores, ...Object.fromEntries(nuevas) }));
        }
      } catch (err) {
        if (err.name !== 'CanceledError') {
          fijarErrorServidor(err.message || 'No se pudo generar el reporte.');
          fijarReporte(null);
        }
      } finally {
        if (consultaRef.current === controlador) {
          fijarCargando(false);
        }
      }
    }, 300);
    return () => clearTimeout(espera);
  }, [tipo, consulta, errorFiltros]);

  // Parámetros del PDF; en indicadores van las secciones marcadas con sus filtros.
  const parametrosPdf = () => {
    if (!porPestana) return { parametros: limpiar(filtros) };
    const marcados = INDICADORES.filter((i) => incluidos[i.id]);
    if (!marcados.length) return { aviso: MENSAJES_INDICADORES.sinSecciones };
    for (const { id, nombre } of marcados) {
      const error = errorDeIndicador(id, filtrosPorTipo.indicadores[id]);
      if (error) return { aviso: `${nombre}: ${error}` };
    }
    const ids = marcados.map((i) => i.id);
    return { parametros: limpiar(parametrosIndicadores(filtrosPorTipo.indicadores, ids)) };
  };

  const exportarPdf = async () => {
    if (exportando) {
      return;
    }
    const { parametros, aviso = '' } = parametrosPdf();
    fijarAvisoExportacion(aviso);
    if (aviso) {
      return;
    }
    fijarExportando(true);
    try {
      const { blob: archivoBinario } = await apiReportes.descargarPdf(tipo, parametros);
      guardarArchivo(archivoBinario, `reporte_${tipo}_${hoyEnLima()}.pdf`);
    } catch (err) {
      fijarAvisoExportacion(err.message || 'No se pudo exportar el PDF.');
    } finally {
      fijarExportando(false);
    }
  };

  // Descarta respuestas de otro reporte o de otra pestaña.
  const vigente = reporte?.tipo === tipo && (!porPestana || reporte.secciones[0].id === pestana);

  return {
    tipo,
    fijarTipo: cambiarTipo,
    pestana,
    fijarPestana: cambiarPestana,
    incluidos,
    alternarIncluido,
    opciones,
    filtros,
    cambiarFiltro,
    cambiarFiltros,
    restablecerFiltros,
    reporte: !errorFiltros && vigente ? reporte : null,
    cargando,
    error: errorFiltros || errorServidor,
    avisoExportacion,
    exportando,
    exportarPdf,
    categorias,
  };
}
