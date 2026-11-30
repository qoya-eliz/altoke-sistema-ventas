import { formatearSoles } from '../../../utilidades/comunes/formatos.js';
import { formatearFechaHora } from '../../../utilidades/comunes/fechas.js';
import Paginacion from '../../../componentes/Paginacion.jsx';
import { obtenerCatalogos } from '../../../api/catalogos.api.js';
import apiVentas from '../ventas.api.js';
import {
  EntradaValidada,
  SelectorValidado,
  FormularioValidado,
} from '../../../componentes/CamposValidados.jsx';
import { useState, useEffect } from 'react';
import ModalDetalleVenta from '../componentes/ModalDetalleVenta.jsx';
import ModalComprobante from '../componentes/ModalComprobante.jsx';

const filtrosVacios = {
  busqueda: '',
  desde: '',
  hasta: '',
  id_tipo_comprobante: '',
  id_metodo_pago: '',
};

export default function PaginaHistorialVentas() {
  const [ventas, fijarVentas] = useState([]);

  const [catalogos, fijarCatalogos] = useState({
    tipos_comprobante: [],
    metodos_pago: [],
  });

  // Filtros

  const [filtros, fijarFiltros] = useState(filtrosVacios);

  const [cargando, fijarCargando] = useState(false);
  const [errorCarga, fijarErrorCarga] = useState('');
  const [ventaSeleccionada, fijarVentaSeleccionada] = useState(null);
  const [ventaComprobante, fijarVentaComprobante] = useState(null);

  // Paginación
  const [paginaActual, fijarPaginaActual] = useState(1);
  const registrosPorPagina = 8;

  // Cargar catálogos

  async function cargarCatalogos() {
    try {
      const resp = await obtenerCatalogos();

      fijarCatalogos({
        tipos_comprobante: resp.data?.datos?.tipos_comprobante || [],
        metodos_pago: resp.data?.datos?.metodos_pago || [],
      });
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudieron cargar los datos.');
    }
  }

  // Consultar historial de ventas

  async function cargarVentas(filtrosElegidos = filtros) {
    fijarCargando(true);
    fijarErrorCarga('');

    try {
      const parametros = new URLSearchParams();

      Object.entries(filtrosElegidos).forEach(([clave, valor]) => {
        if (valor !== '' && valor !== null && valor !== undefined) {
          parametros.append(clave, valor);
        }
      });

      const consultar = parametros.toString();
      const resp = await apiVentas.listar(consultar ? `?${consultar}` : '');

      fijarVentas(resp.data?.datos || []);
      fijarPaginaActual(1);
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudo cargar el historial.');
    } finally {
      fijarCargando(false);
    }
  }

  // Actualizar filtros al escribir o seleccionar opciones
  const cambiarFiltro = (e) => {
    const { name: nombre, value: valor } = e.target;

    fijarFiltros((filtrosPrevios) => ({
      ...filtrosPrevios,
      [nombre]: valor,
    }));
  };

  // Buscar con los filtros seleccionados
  const enviarBusqueda = (e) => {
    e.preventDefault();
    cargarVentas(filtros);
  };

  // LIMPIAR FILTROS Y RECARGAR EL HISTORIAL
  const limpiarFiltros = () => {
    fijarFiltros(filtrosVacios);
    fijarPaginaActual(1);
    cargarVentas(filtrosVacios);
  };

  // Consultar detalle de una venta
  const abrirDetalle = async (id_venta) => {
    try {
      const resp = await apiVentas.obtener(id_venta);
      fijarVentaSeleccionada(resp.data?.datos || null);
    } catch (err) {
      fijarErrorCarga(err.message || 'No se pudieron cargar los datos.');
      alert('Error al consultar detalle de venta.');
    }
  };

  // Datos de paginación
  const ultimoIndice = paginaActual * registrosPorPagina;
  const primerIndice = ultimoIndice - registrosPorPagina;
  const ventasPagina = ventas.slice(primerIndice, ultimoIndice);
  const totalPaginas = Math.ceil(ventas.length / registrosPorPagina) || 1;

  useEffect(() => {
    // Cancela el inicio pendiente si React desmonta la vista (incluido StrictMode).
    let activo = true;
    queueMicrotask(() => {
      if (!activo) {
        return;
      }
      cargarCatalogos();
      cargarVentas(filtrosVacios);
    });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className="contenido-pagina">
      {errorCarga && (
        <div className="alert alert-danger" role="alert">
          {errorCarga}
        </div>
      )}
      {/* Tarjeta de filtros */}
      <div className="tarjeta-filtros mb-3">
        <FormularioValidado onSubmit={enviarBusqueda}>
          {/* Búsqueda por comprobante */}
          <div className="mb-3">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <i className="bi bi-search text-muted"></i>
              </span>

              <EntradaValidada
                type="text"
                className="form-control"
                name="busqueda"
                tipoNombre="busqueda"
                placeholder="Buscar por N° de comprobante..."
                value={filtros.busqueda}
                onChange={cambiarFiltro}
              />

              <button
                type="button"
                className="btn btn-light border btn-sm"
                onClick={limpiarFiltros}
                title="Limpiar filtros"
                aria-label="Limpiar todos los filtros"
              >
                <i className="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>
          </div>

          {/* Filtros adicionales */}
          <div className="row g-2 align-items-end">
            <div className="col-md-5">
              <label className="form-label small fw-semibold text-muted mb-1">
                Rango de fecha
              </label>

              <div className="input-group input-group-sm">
                <EntradaValidada
                  type="date"
                  className="form-control"
                  name="desde"
                  max={filtros.hasta || undefined}
                  value={filtros.desde}
                  onChange={cambiarFiltro}
                  title="Desde"
                />

                <EntradaValidada
                  type="date"
                  className="form-control"
                  name="hasta"
                  min={filtros.desde || undefined}
                  value={filtros.hasta}
                  onChange={cambiarFiltro}
                  title="Hasta"
                />
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Tipo de comprobante
              </label>

              <SelectorValidado
                className="form-select form-select-sm"
                name="id_tipo_comprobante"
                value={filtros.id_tipo_comprobante}
                onChange={cambiarFiltro}
              >
                <option value="">Todos</option>

                {catalogos.tipos_comprobante.map((tipo) => (
                  <option key={tipo.id_tipo_comprobante} value={tipo.id_tipo_comprobante}>
                    {tipo.nombre}
                  </option>
                ))}
              </SelectorValidado>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Método de pago
              </label>

              <SelectorValidado
                className="form-select form-select-sm"
                name="id_metodo_pago"
                value={filtros.id_metodo_pago}
                onChange={cambiarFiltro}
              >
                <option value="">Todos</option>

                {catalogos.metodos_pago.map((metodo) => (
                  <option key={metodo.id_metodo_pago} value={metodo.id_metodo_pago}>
                    {metodo.nombre}
                  </option>
                ))}
              </SelectorValidado>
            </div>

            <div className="col-md-1 d-flex gap-1">
              <button
                type="submit"
                className="btn boton-dorado btn-sm w-100"
                title="Filtrar"
                aria-label="Aplicar filtros"
              >
                <i className="bi bi-funnel"></i>
              </button>
            </div>
          </div>
        </FormularioValidado>
      </div>

      {/* Tabla de historial de ventas */}
      <div className="tarjeta-contenido">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold m-0" style={{ color: '#45131a' }}>
            <i className="bi bi-clock-history me-2"></i>
            Historial de comprobantes emitidos
          </h6>

          <span className="small text-muted">{ventas.length} comprobantes</span>
        </div>

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>

            <div className="small text-muted mt-2">Cargando historial de ventas...</div>
          </div>
        ) : ventas.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-inbox fs-2"></i>
            <p className="mt-2 mb-0">
              No se encontraron ventas para los criterios ingresados.
            </p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table
                className="table table-hover align-middle mb-0"
                style={{ fontSize: '0.86rem' }}
              >
                <thead style={{ backgroundColor: '#FAF5EE' }}>
                  <tr style={{ color: '#45131a' }}>
                    <th>FECHA/HORA</th>
                    <th>N° COMPROBANTE</th>
                    <th>TIPO</th>
                    <th>CLIENTE</th>
                    <th>MÉTODO DE PAGO</th>
                    <th className="text-end">TOTAL</th>
                    <th className="text-center">ACCIONES</th>
                  </tr>
                </thead>

                <tbody>
                  {ventasPagina.map((venta) => (
                    <tr key={venta.id_venta}>
                      <td className="text-muted">
                        {venta.fecha_hora_fin
                          ? formatearFechaHora(venta.fecha_hora_fin)
                          : '—'}
                      </td>

                      <td className="fw-bold">
                        {venta.serie_comprobante}-{venta.numero_comprobante}
                      </td>

                      <td>
                        <span className="badge bg-light text-dark border">
                          {venta.tipo_comprobante}
                        </span>
                      </td>

                      <td className="fw-semibold text-dark">{venta.cliente_nombre}</td>

                      <td>{venta.metodo_pago}</td>

                      <td className="text-end fw-bold" style={{ color: '#248A44' }}>
                        {formatearSoles(venta.total)}
                      </td>

                      <td className="text-center">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger py-0 px-2 d-inline-flex align-items-center gap-1"
                          onClick={() => abrirDetalle(venta.id_venta)}
                          title="Ver detalle del comprobante"
                        >
                          <i className="bi bi-eye"></i>
                          <span>Ver Detalle</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Paginación */}
            <Paginacion paginaActual={paginaActual} totalPaginas={totalPaginas} alCambiarPagina={fijarPaginaActual} />
          </>
        )}
      </div>

      {/* Modal de detalle de venta */}
      {ventaSeleccionada && (
        <ModalDetalleVenta
          venta={ventaSeleccionada}
          alCerrar={() => fijarVentaSeleccionada(null)}
          alImprimir={(ventaPorImprimir) => {
            fijarVentaSeleccionada(null);
            fijarVentaComprobante(ventaPorImprimir);
          }}
        />
      )}

      {/* Modal de ticket térmico */}
      {ventaComprobante && (
        <ModalComprobante venta={ventaComprobante} alCerrar={() => fijarVentaComprobante(null)} />
      )}
    </div>
  );
}
