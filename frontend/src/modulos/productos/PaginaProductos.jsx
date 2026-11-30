import {
  EntradaValidada,
  SelectorValidado,
  FormularioValidado,
} from '../../componentes/CamposValidados.jsx';
import TarjetaMetrica from '../../componentes/TarjetaMetrica.jsx';
import {
  ModalExito,
  ModalConfirmarInactivacion,
} from '../../componentes/ModalesAccion.jsx';
import FormularioProducto from './FormularioProducto.jsx';
import TablaProductos from './TablaProductos.jsx';
import useProductos from './useProductos.js';
export default function PaginaProductos() {
  const {
    esAdministrador,
    productos,
    metricas,
    categorias,
    busqueda,
    fijarBusqueda,
    idCategoria,
    fijarIdCategoria,
    filtroEstado,
    fijarFiltroEstado,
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
  } = useProductos();
  return (
    <div className="contenido-pagina" aria-busy={guardando}>
      {errorCarga && (
        <div className="alert alert-danger" role="alert">
          {errorCarga}{' '}
          <button className="btn btn-sm btn-outline-danger" onClick={() => cargarDatos()}>
            Reintentar
          </button>
        </div>
      )}
      <ModalExito
        estaAbierto={!!avisoExito}
        titulo="Operación completada"
        mensaje={avisoExito}
        alCerrar={() => fijarAvisoExito('')}
      />
      <ModalConfirmarInactivacion
        entidad="producto"
        estaAbierto={confirmarInactivacion}
        nombreElemento={productoEnEdicion?.nombre}
        alCancelar={() => fijarConfirmarInactivacion(false)}
        alConfirmar={() => {
          fijarConfirmarInactivacion(false);
          enviarEdicion({ preventDefault() {} }, true);
        }}
      />

      {/* Tarjeta de Filtros */}
      <div className="tarjeta-filtros">
        <FormularioValidado
          ocupado={guardando}
          errorServidor={errorModal}
          onChangeCapture={() => fijarErrorModal('')}
          onSubmit={(e) => {
            e.preventDefault();
            cargarDatos();
          }}
        >
          <div className="row g-2 align-items-end">
            <div className={esAdministrador ? "col-md-3" : "col-md-5"}>
              <label className="form-label small fw-semibold text-muted mb-1">
                Buscar producto
              </label>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <EntradaValidada
                  name="busqueda"
                  type="text"
                  className="form-control"
                  placeholder="Buscar por código, código de barras o nombre..."
                  value={busqueda}
                  onChange={(e) => fijarBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Categoría
              </label>
              <SelectorValidado
                name="idCategoria"
                className="form-select form-select-sm"
                value={idCategoria}
                onChange={(e) => fijarIdCategoria(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {categorias.map((c) => (
                  <option key={c.id_categoria} value={c.id_categoria}>
                    {c.nombre}
                  </option>
                ))}
              </SelectorValidado>
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-semibold text-muted mb-1">
                Alerta stock
              </label>
              <SelectorValidado
                name="alertaStock"
                className="form-select form-select-sm"
                value={alertaStock}
                onChange={(e) => fijarAlertaStock(e.target.value)}
              >
                <option value="">Todos (Normales y bajo)</option>
                <option value="bajo">Stock Bajo</option>
              </SelectorValidado>
            </div>

            {esAdministrador && (
              <div className="col-md-2">
                <label className="form-label small fw-semibold text-muted mb-1" htmlFor="filtro-estado-productos">Estado</label>
                <SelectorValidado id="filtro-estado-productos" name="filtroEstado" className="form-select form-select-sm" value={filtroEstado} onChange={(e) => fijarFiltroEstado(e.target.value)}>
                  <option value="">Todos</option>
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </SelectorValidado>
              </div>
            )}

            <div className="col-md-2 d-flex gap-1">
              <button
                type="submit"
                className="btn boton-dorado btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
              >
                <i className="bi bi-funnel"></i>
                <span>Aplicar filtros</span>
              </button>
              <button
                type="button"
                className="btn btn-light border btn-sm"
                onClick={() => {
                  fijarBusqueda('');
                  fijarIdCategoria('');
                  fijarAlertaStock('');
                  fijarFiltroEstado('');
                  cargarDatos({
                    busqueda: '',
                    id_categoria: '',
                    alerta_stock: '',
                    estado: '',
                  });
                }}
                title="Limpiar"
              >
                <i className="bi bi-arrow-counterclockwise"></i>
              </button>
            </div>
          </div>
        </FormularioValidado>
      </div>

      {/* 3 Tarjetas de Métricas */}
      {esAdministrador && (
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <TarjetaMetrica
              etiqueta="TOTAL PRODUCTOS"
              valor={metricas.total_productos || 0}
              subtexto="Artículos registrados en catálogo"
              icono="bi-box-seam"
            />
          </div>
          <div className="col-md-4">
            <TarjetaMetrica
              etiqueta="STOCK BAJO"
              valor={metricas.stock_bajo || 0}
              subtexto="Productos con stock igual o inferior al mínimo"
              icono="bi-exclamation-triangle"
            />
          </div>
          <div className="col-md-4">
            <TarjetaMetrica
              etiqueta="CATEGORÍAS ACTIVAS"
              valor={`${metricas.categorias_activas || 0} Familias`}
              subtexto="Líneas de productos vigentes"
              icono="bi-tags"
            />
          </div>
        </div>
      )}

      {/* Tabla Catálogo de Productos */}
      <div className="tarjeta-contenido">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold m-0" style={{ color: '#45131a' }}>
            <i className="bi bi-boxes me-2"></i>
            Catálogos de Productos
          </h6>
          {esAdministrador && (
            <button
              className="btn boton-granate btn-sm d-flex align-items-center gap-1"
              onClick={() => {
                fijarErrorModal('');
                fijarRegistroInicial(formularioRegistro);
                fijarMostrarRegistro(true);
              }}
            >
              <i className="bi bi-plus-circle-fill"></i>
              <span>Registrar nuevo producto</span>
            </button>
          )}
        </div>

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status"></div>
            <div className="small text-muted mt-2">Cargando inventario...</div>
          </div>
        ) : productos.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-inbox fs-2"></i>
            <p className="mt-2 mb-0">No se encontraron productos en el inventario.</p>
          </div>
        ) : (
          <>
            <TablaProductos
              esAdministrador={esAdministrador}
              productosPagina={productosPagina}
              abrirEdicion={abrirEdicion}
            />

            {/* Paginación */}
            {totalPaginas > 1 && (
              <div className="d-flex justify-content-end align-items-center gap-2 mt-3 pt-2 border-top">
                <button
                  className="btn btn-sm btn-light border"
                  disabled={paginaActual === 1}
                  onClick={() => fijarPaginaActual(paginaActual - 1)}
                >
                  Anterior
                </button>
                {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((numeroPagina) => (
                  <button
                    key={numeroPagina}
                    className={`btn btn-sm ${paginaActual === numeroPagina ? 'boton-dorado' : 'btn-light border'}`}
                    onClick={() => fijarPaginaActual(numeroPagina)}
                  >
                    {numeroPagina}
                  </button>
                ))}
                <button
                  className="btn btn-sm btn-light border"
                  disabled={paginaActual === totalPaginas}
                  onClick={() => fijarPaginaActual(paginaActual + 1)}
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Registrar Nuevo Producto (Visual Reference 8) */}
      {mostrarRegistro && (
        <FormularioProducto
          modo="crear"
          guardando={guardando}
          solicitarAccion={solicitarAccion}
          fijarMostrarRegistro={fijarMostrarRegistro}
          formularioRegistro={formularioRegistro}
          registroInicial={registroInicial}
          errorModal={errorModal}
          fijarErrorModal={fijarErrorModal}
          enviarRegistro={enviarRegistro}
          fijarFormularioRegistro={fijarFormularioRegistro}
          categorias={categorias}
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
        />
      )}

      {/* Modal Modificar Producto (Visual Reference 9) */}
      {mostrarEdicion && productoEnEdicion && (
        <FormularioProducto
          modo="editar"
          guardando={guardando}
          solicitarAccion={solicitarAccion}
          fijarMostrarRegistro={fijarMostrarRegistro}
          formularioRegistro={formularioRegistro}
          registroInicial={registroInicial}
          errorModal={errorModal}
          fijarErrorModal={fijarErrorModal}
          enviarRegistro={enviarRegistro}
          fijarFormularioRegistro={fijarFormularioRegistro}
          categorias={categorias}
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
          codigoInterno={productoEnEdicion.cod_producto}
          tieneVentas={productoEnEdicion.tieneVentas}
        />
      )}
    </div>
  );
}
