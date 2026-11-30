import { CLIENTE_GENERICO } from '../../utilidades/comunes/catalogo-validaciones.js';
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
import FormularioCliente from './FormularioCliente.jsx';
import TablaClientes from './TablaClientes.jsx';
import apiClientes from './clientes.api.js';
import useEliminacionFisica from '../../ganchos/useEliminacionFisica.js';
import DialogoEliminacion from '../../componentes/modales/DialogoEliminacion.jsx';
import useClientes from './useClientes.js';
export default function PaginaClientes() {
  const {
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
  } = useClientes();
  const eliminacion = useEliminacionFisica({
    eliminar: apiClientes.eliminar,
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
        entidad="cliente"
        estaAbierto={confirmarInactivacion}
        nombreElemento={clienteEnEdicion?.nombre_razon_social}
        alCancelar={() => fijarConfirmarInactivacion(false)}
        alConfirmar={() => {
          fijarConfirmarInactivacion(false);
          enviarEdicion({ preventDefault() {} }, true);
        }}
      />
      <DialogoEliminacion
        entidad="cliente"
        registroSeleccionado={eliminacion.registroSeleccionado}
        mensajeBloqueo={eliminacion.mensajeBloqueo}
        procesando={eliminacion.procesando}
        alAceptar={eliminacion.confirmarEliminacion}
        alDescartar={eliminacion.cancelarEliminacion}
        alCerrarBloqueo={eliminacion.cerrarBloqueo}
      />

      {/* Alerta de Éxito Flotante */}

      {/* Barra de Búsqueda y Filtros */}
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
            <div className="col-md-5">
              <label className="form-label small fw-semibold text-muted mb-1">
                Buscar cliente
              </label>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <EntradaValidada
                  name="busqueda"
                  tipoNombre="busqueda"
                  type="text"
                  className="form-control"
                  placeholder="Buscar por documento (DNI/RUC/CE) o nombre..."
                  value={busqueda}
                  onChange={(e) => fijarBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold text-muted mb-1">
                Tipo de Documento
              </label>
              <SelectorValidado
                name="idTipoDocumento"
                className="form-select form-select-sm"
                value={idTipoDocumento}
                onChange={(e) => fijarIdTipoDocumento(e.target.value)}
              >
                <option value="">Todos</option>
                {tiposDocumento.map((t) => (
                  <option key={t.id_tipo_documento} value={t.id_tipo_documento}>
                    {t.abreviatura} - {t.descripcion}
                  </option>
                ))}
              </SelectorValidado>
            </div>

            {esAdministrador && (
              <div className="col-md-2">
                <label className="form-label small fw-semibold text-muted mb-1">
                  Estado
                </label>
                <SelectorValidado
                  name="filtroEstado"
                  className="form-select form-select-sm"
                  value={filtroEstado}
                  onChange={(e) => fijarFiltroEstado(e.target.value)}
                >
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
                  fijarIdTipoDocumento('');
                  fijarFiltroEstado('');
                  cargarDatos({ busqueda: '', id_tipo_documento: '', estado: '' });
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
              etiqueta="TOTAL CLIENTES"
              valor={metricas.total_clientes || 0}
              subtexto="Clientes registrados en el sistema"
              icono="bi-people"
            />
          </div>
          <div className="col-md-4">
            <TarjetaMetrica
              etiqueta="CLIENTES ACTIVOS"
              valor={metricas.clientes_activos || 0}
              subtexto="Habilitados para compras"
              icono="bi-person-check"
            />
          </div>
          <div className="col-md-4">
            <TarjetaMetrica
              etiqueta="CLIENTES GENÉRICOS"
              valor={metricas.clientes_genericos || 0}
              subtexto={`${CLIENTE_GENERICO} para ventas rápidas`}
              icono="bi-person-badge"
            />
          </div>
        </div>
      )}

      {/* Tabla Registro General de Clientes */}
      <div className="tarjeta-contenido">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold m-0" style={{ color: '#45131a' }}>
            <i className="bi bi-person-lines-fill me-2"></i>
            {esAdministrador ? 'Registro general de clientes' : 'Clientes activos'}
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
              <i className="bi bi-person-plus-fill"></i>
              <span>Nuevo Cliente</span>
            </button>
          )}
        </div>

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status"></div>
            <div className="small text-muted mt-2">Cargando clientes...</div>
          </div>
        ) : clientes.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-inbox fs-2"></i>
            <p className="mt-2 mb-0">No se encontraron clientes.</p>
          </div>
        ) : (
          <>
            <TablaClientes
              esAdministrador={esAdministrador}
              clientesPagina={clientesPagina}
              abrirEdicion={abrirEdicion}
              alSolicitarEliminacion={eliminacion.solicitarEliminacion}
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

      {/* Modal Registrar Nuevo Cliente (Visual Reference 5) */}
      {mostrarRegistro && (
        <FormularioCliente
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
          tiposDocumento={tiposDocumento}
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          clienteEnEdicion={clienteEnEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
        />
      )}

      {/* Modal Editar Datos del Cliente (Visual Reference 6) */}
      {mostrarEdicion && clienteEnEdicion && (
        <FormularioCliente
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
          tiposDocumento={tiposDocumento}
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          clienteEnEdicion={clienteEnEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
        />
      )}
    </div>
  );
}
