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
import FormularioUsuario from './FormularioUsuario.jsx';
import TablaUsuarios from './TablaUsuarios.jsx';
import useUsuarios from './useUsuarios.js';
export default function PaginaUsuarios() {
  const {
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
  } = useUsuarios();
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
        entidad="usuario"
        titulo={
          String(formularioEdicion.id_rol) !== String(usuarioEnEdicion?.id_rol)
            ? 'Cambiar rol de usuario'
            : 'Inactivar usuario'
        }
        textoConfirmar={
          String(formularioEdicion.id_rol) !== String(usuarioEnEdicion?.id_rol)
            ? 'Cambiar rol'
            : 'Inactivar'
        }
        mensaje={
          String(formularioEdicion.id_rol) !== String(usuarioEnEdicion?.id_rol)
            ? `${roles.find((r) => String(r.id_rol) === String(usuarioEnEdicion?.id_rol))?.nombre || 'Rol actual'} → ${roles.find((r) => String(r.id_rol) === String(formularioEdicion.id_rol))?.nombre || 'Nuevo rol'}. Cambiarán sus permisos.${!formularioEdicion.estado ? ' Además, no podrá acceder al sistema.' : ''}`
            : 'No podrá acceder al sistema.'
        }
        estaAbierto={confirmarInactivacion}
        nombreElemento={usuarioEnEdicion?.nom_usuario}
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
            <div className="col-md-5">
              <label className="form-label small fw-semibold text-muted mb-1">
                Buscar personal
              </label>
              <div className="input-group input-group-sm">
                <span className="input-group-text bg-white">
                  <i className="bi bi-search text-muted"></i>
                </span>
                <EntradaValidada
                  name="busqueda"
                  type="text"
                  className="form-control"
                  placeholder="Buscar por documento (DNI/RUC/CE), nombre o usuario..."
                  value={busqueda}
                  onChange={(e) => fijarBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold text-muted mb-1">Rol</label>
              <SelectorValidado
                name="idRol"
                className="form-select form-select-sm"
                value={idRol}
                onChange={(e) => fijarIdRol(e.target.value)}
              >
                <option value="">Todos</option>
                {roles.map((r) => (
                  <option key={r.id_rol} value={r.id_rol}>
                    {r.nombre}
                  </option>
                ))}
              </SelectorValidado>
            </div>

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
                  fijarIdRol('');
                  fijarFiltroEstado('');
                  cargarDatos({ busqueda: '', id_rol: '', estado: '' });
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
            etiqueta="TOTAL USUARIOS"
            valor={metricas.total_usuarios || 0}
            subtexto="Colaboradores registrados en el sistema"
            icono="bi-people"
          />
        </div>
        <div className="col-md-4">
          <TarjetaMetrica
            etiqueta="PERSONAL ACTIVO"
            valor={metricas.personal_activo || 0}
            subtexto="Usuarios autorizados con acceso activo"
            icono="bi-person-check"
          />
        </div>
        <div className="col-md-4">
          <TarjetaMetrica
            etiqueta="ROLES CONFIGURADOS"
            valor={metricas.roles_configurados || 0}
            subtexto="Perfiles de acceso del sistema"
            icono="bi-shield-lock"
          />
        </div>
      </div>

      {/* Tabla Control de Accesos y Usuario */}
      <div className="tarjeta-contenido">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold m-0" style={{ color: '#45131a' }}>
            <i className="bi bi-person-badge-fill me-2"></i>
            Control de accesos y usuario
          </h6>
          <button
            className="btn boton-granate btn-sm d-flex align-items-center gap-1"
            onClick={() => {
              fijarErrorModal('');
              fijarRegistroInicial(formularioRegistro);
              fijarMostrarRegistro(true);
            }}
          >
            <i className="bi bi-person-plus-fill"></i>
            <span>Registrar nuevo usuario</span>
          </button>
        </div>

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger" role="status"></div>
            <div className="small text-muted mt-2">Cargando personal...</div>
          </div>
        ) : usuarios.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <i className="bi bi-inbox fs-2"></i>
            <p className="mt-2 mb-0">No se encontraron usuarios.</p>
          </div>
        ) : (
          <>
            <TablaUsuarios usuariosPagina={usuariosPagina} abrirEdicion={abrirEdicion} />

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

      {/* Modal Registrar Nuevo Usuario (Visual Reference 14) */}
      {mostrarRegistro && (
        <FormularioUsuario
          metricas={metricas}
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
          roles={roles}
          previsualizarUsuario={previsualizarUsuario}
          verContrasenaRegistro={verContrasenaRegistro}
          fijarVerContrasenaRegistro={fijarVerContrasenaRegistro}
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
          usuarioEnEdicion={usuarioEnEdicion}
          verContrasenaEdicion={verContrasenaEdicion}
          fijarVerContrasenaEdicion={fijarVerContrasenaEdicion}
        />
      )}

      {/* Modal Modificar Usuario (Visual Reference 15) */}
      {mostrarEdicion && usuarioEnEdicion && (
        <FormularioUsuario
          metricas={metricas}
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
          roles={roles}
          previsualizarUsuario={previsualizarUsuario}
          verContrasenaRegistro={verContrasenaRegistro}
          fijarVerContrasenaRegistro={fijarVerContrasenaRegistro}
          fijarMostrarEdicion={fijarMostrarEdicion}
          formularioEdicion={formularioEdicion}
          edicionInicial={edicionInicial}
          enviarEdicion={enviarEdicion}
          fijarFormularioEdicion={fijarFormularioEdicion}
          usuarioEnEdicion={usuarioEnEdicion}
          verContrasenaEdicion={verContrasenaEdicion}
          fijarVerContrasenaEdicion={fijarVerContrasenaEdicion}
        />
      )}
    </div>
  );
}
