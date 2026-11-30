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
import FormularioCategoria from './FormularioCategoria.jsx';
import TablaCategorias from './TablaCategorias.jsx';
import useCategorias from './useCategorias.js';
import apiCategorias from './categorias.api.js';
import useEliminacionFisica from '../../ganchos/useEliminacionFisica.js';
import DialogoEliminacion from '../../componentes/modales/DialogoEliminacion.jsx';
export default function PaginaCategorias() {
  const {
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
  } = useCategorias();
  const eliminacion = useEliminacionFisica({
    eliminar: apiCategorias.eliminar,
    alEliminar: (mensaje) => {
      fijarAvisoExito(mensaje);
      cargarDatos();
    },
  });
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
        entidad="categoría"
        estaAbierto={confirmarInactivacion}
        nombreElemento={categoriaEnEdicion?.nombre}
        alCancelar={() => fijarConfirmarInactivacion(false)}
        alConfirmar={() => {
          fijarConfirmarInactivacion(false);
          enviarEdicion({ preventDefault() {} }, true);
        }}
      />
      <DialogoEliminacion
        entidad="categoría"
        registroSeleccionado={eliminacion.registroSeleccionado}
        mensajeBloqueo={eliminacion.mensajeBloqueo}
        procesando={eliminacion.procesando}
        alAceptar={eliminacion.confirmarEliminacion}
        alDescartar={eliminacion.cancelarEliminacion}
        alCerrarBloqueo={eliminacion.cerrarBloqueo}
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
            <div className="col-md-7">
              <label className="form-label small fw-semibold text-muted mb-1">
                Buscar categoría
              </label>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <EntradaValidada
                  name="busqueda"
                  type="text"
                  className="form-control"
                  placeholder="Buscar Categoría..."
                  value={busqueda}
                  onChange={(e) => fijarBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Estado
              </label>
              <SelectorValidado
                name="filtroEstado"
                className="form-select form-select-sm"
                value={filtroEstado}
                onChange={(e) => fijarFiltroEstado(e.target.value)}
              >
                <option value="">Todas (Activas / Inactivas)</option>
                <option value="true">Activas</option>
                <option value="false">Inactivas</option>
              </SelectorValidado>
            </div>

            <div className="col-md-2 d-flex gap-1">
              <button
                type="submit"
                className="btn boton-dorado btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
              >
                <i className="bi bi-funnel"></i>
                <span>Aplicar filtros</span>
              </button>
              {/* DE AQUI ESTOY SACANDO */}
              <button
                type="button"
                className="btn btn-light border btn-sm"
                onClick={() => {
                  fijarBusqueda('');
                  fijarFiltroEstado('');
                  cargarDatos({ busqueda: '', estado: '' });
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
      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <TarjetaMetrica
            etiqueta="TOTAL CATEGORÍAS"
            valor={`${metricas.total_familias || 0} Familias`}
            subtexto="Líneas registradas en el minimarket"
            icono="bi-collection"
          />
        </div>
        <div className="col-md-4">
          <TarjetaMetrica
            etiqueta="CATEGORÍAS ACTIVAS"
            valor={`${metricas.categorias_activas || 0} Visibles`}
            subtexto="Disponibles en punto de venta y catálogo"
            icono="bi-eye"
          />
        </div>
        <div className="col-md-4">
          <TarjetaMetrica
            etiqueta="CATEGORÍA MÁS VENDIDA"
            valor={metricas.categoria_mas_vendida || '—'}
            subtexto="Línea líder en preferencia de clientes"
            icono="bi-star-fill"
          />
        </div>
      </div>

      {/* Listado general de categorías */}
      <div className="tarjeta-contenido">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold m-0" style={{ color: '#45131a' }}>
            <i className="bi bi-collection-fill me-2"></i>
            Listado general de categorías
          </h6>
          <button
            className="btn boton-granate btn-sm d-flex align-items-center gap-1"
            onClick={() => {
              fijarErrorModal('');
              fijarRegistroInicial(formularioRegistro);
              fijarMostrarRegistro(true);
            }}
          >
            <i className="bi bi-plus-circle-fill"></i>
            <span>Registrar nueva categoría</span>
          </button>
        </div>

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status"></div>
            <div className="small text-muted mt-2">Cargando categorías...</div>
          </div>
        ) : categorias.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-inbox fs-2"></i>
            <p className="mt-2 mb-0">No se encontraron categorías registradas.</p>
          </div>
        ) : (
          <>
            <TablaCategorias
              categoriasPagina={categoriasPagina}
              abrirEdicion={abrirEdicion}
              alSolicitarEliminacion={eliminacion.solicitarEliminacion}
            />

            <p className="small text-muted mt-3 mb-0">Total: {categorias.length} registros</p>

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

      {/* Modal Registrar Categoría (Visual Reference 11) */}
      {mostrarRegistro && (
        <FormularioCategoria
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
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
        />
      )}

      {/* Modal Modificar Categoría (Visual Reference 12) */}
      {mostrarEdicion && categoriaEnEdicion && (
        <FormularioCategoria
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
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
        />
      )}
    </div>
  );
}
