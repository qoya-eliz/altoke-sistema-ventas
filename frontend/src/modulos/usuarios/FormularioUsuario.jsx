import { abreviaturaDocumento } from '../../utilidades/validacionCampos.js';
import {
  EntradaValidada,
  SelectorValidado,
  FormularioValidado,
} from '../../componentes/CamposValidados.jsx';
export default function FormularioUsuario({
  modo,
  metricas,
  guardando,
  solicitarAccion,
  fijarMostrarRegistro,
  formularioRegistro,
  registroInicial,
  errorModal,
  fijarErrorModal,
  enviarRegistro,
  fijarFormularioRegistro,
  tiposDocumento,
  roles,
  previsualizarUsuario,
  verContrasenaRegistro,
  fijarVerContrasenaRegistro,
  fijarMostrarEdicion,
  formularioEdicion,
  edicionInicial,
  enviarEdicion,
  fijarFormularioEdicion,
  usuarioEnEdicion,
  verContrasenaEdicion,
  fijarVerContrasenaEdicion,
}) {
  const ultimoAdministrador = usuarioEnEdicion?.rol === 'Administrador' && Boolean(usuarioEnEdicion?.estado) && Number(metricas?.administradores_activos) === 1;
  return modo === 'crear' ? (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content border-0 shadow-lg"
          style={{ borderRadius: '12px' }}
        >
          <div className="modal-header cabecera-ventana d-flex justify-content-between align-items-center">
            <h5 className="modal-title m-0">
              <i className="bi bi-person-plus-fill me-2"></i>
              REGISTRAR NUEVO USUARIO
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              disabled={guardando}
              onClick={() =>
                solicitarAccion(
                  () => fijarMostrarRegistro(false),
                  JSON.stringify(formularioRegistro) !== JSON.stringify(registroInicial),
                )
              }
            ></button>
          </div>

          <FormularioValidado
            ocupado={guardando}
            errorServidor={errorModal}
            onChangeCapture={() => fijarErrorModal('')}
            onSubmit={enviarRegistro}
          >
            <div className="modal-body p-4">
              <p className="text-muted small mb-3">
                Ingresa los datos para agregar un nuevo usuario al sistema.
              </p>

              {errorModal && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-bold">Tipo de documento *</label>
                <SelectorValidado
                  name="id_tipo_documento"
                  className="form-select form-select-sm"
                  value={formularioRegistro.id_tipo_documento}
                  onChange={(e) =>
                    fijarFormularioRegistro({
                      ...formularioRegistro,
                      id_tipo_documento: e.target.value,
                    })
                  }
                  required
                >
                  {tiposDocumento.map((t) => (
                    <option key={t.id_tipo_documento} value={t.id_tipo_documento}>
                      {t.abreviatura}
                    </option>
                  ))}
                </SelectorValidado>
              </div>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Rol de Usuario *</label>
                  <SelectorValidado
                    name="id_rol"
                    className="form-select form-select-sm"
                    value={formularioRegistro.id_rol}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, id_rol: e.target.value })
                    }
                    required
                  >
                    {roles.map((r) => (
                      <option key={r.id_rol} value={r.id_rol}>
                        {r.nombre}
                      </option>
                    ))}
                  </SelectorValidado>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">N° de Documento *</label>
                  <EntradaValidada
                    name="numero_documento"
                    tipoDocumentoElegido={abreviaturaDocumento(tiposDocumento, formularioRegistro.id_tipo_documento)}
                    type="text"
                    className="form-control form-control-sm"
                    value={formularioRegistro.numero_documento}
                    onChange={(e) =>
                      fijarFormularioRegistro({
                        ...formularioRegistro,
                        numero_documento: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Nombres *</label>
                  <EntradaValidada
                    name="nombres"
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Ej. Angeles"
                    value={formularioRegistro.nombres}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, nombres: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Apellidos *</label>
                  <EntradaValidada
                    name="apellidos"
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Ej. Aguilar Vila"
                    value={formularioRegistro.apellidos}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, apellidos: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Nombre de Usuario *</label>
                  <div className="input-group input-group-sm">
                    <span className="input-group-text bg-light text-muted">@</span>
                    <EntradaValidada
                      type="text"
                      className="form-control bg-light"
                      value={previsualizarUsuario(formularioRegistro.nombres, formularioRegistro.apellidos)}
                      disabled
                      title="Se generará automáticamente con la 1ra letra del nombre + apellido paterno"
                    />
                  </div>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Generado automáticamente según el nombre y apellido.
                  </small>
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold">Contraseña *</label>
                  <div className="input-group input-group-sm">
                    <EntradaValidada
                      name="contrasena"
                      type={verContrasenaRegistro ? 'text' : 'password'}
                      minLength={8}
                      autoComplete="new-password"
                      className="form-control"
                      placeholder="••••••••"
                      value={formularioRegistro.contrasena}
                      onChange={(e) =>
                        fijarFormularioRegistro({ ...formularioRegistro, contrasena: e.target.value })
                      }
                      required
                    />
                    <button
                      type="button"
                      className="input-group-text bg-light text-muted"
                      aria-label={
                        verContrasenaRegistro ? 'Ocultar contraseña' : 'Mostrar contraseña'
                      }
                      onClick={() => fijarVerContrasenaRegistro(!verContrasenaRegistro)}
                    >
                      <i
                        className={`bi ${verContrasenaRegistro ? 'bi-eye-slash' : 'bi-eye'}`}
                      ></i>
                    </button>
                  </div>
                  <small className="text-muted" style={{ fontSize: '0.7rem' }}>
                    Mín. 8 caracteres, 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.
                  </small>
                </div>
              </div>
            </div>

            <div className="modal-footer bg-light px-4 py-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm px-3"
                disabled={guardando}
                onClick={() =>
                  solicitarAccion(
                    () => fijarMostrarRegistro(false),
                    JSON.stringify(formularioRegistro) !== JSON.stringify(registroInicial),
                  )
                }
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="btn boton-granate btn-sm px-3"
              >
                Guardar Usuario
              </button>
            </div>
          </FormularioValidado>
        </div>
      </div>
    </div>
  ) : (
    <div
      className="modal fade show d-block"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content border-0 shadow-lg"
          style={{ borderRadius: '12px' }}
        >
          <div className="modal-header cabecera-ventana d-flex justify-content-between align-items-center">
            <h5 className="modal-title m-0">
              <i className="bi bi-pencil-square me-2"></i>
              EDITAR DATOS DEL USUARIO
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              disabled={guardando}
              onClick={() =>
                solicitarAccion(
                  () => fijarMostrarEdicion(false),
                  JSON.stringify(formularioEdicion) !== JSON.stringify(edicionInicial),
                )
              }
            ></button>
          </div>

          <FormularioValidado
            ocupado={guardando}
            errorServidor={errorModal}
            onChangeCapture={() => fijarErrorModal('')}
            onSubmit={enviarEdicion}
          >
            <div className="modal-body p-4">
              <p className="text-muted small mb-3">
                Gestiona los accesos, credenciales y roles para el personal del
                minimarket.
              </p>

              {errorModal && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              {ultimoAdministrador && (
                <div className="alert alert-warning small" role="status">
                  Es el último administrador activo. Para cambiar su rol o inactivarlo, primero habilite a otro administrador.
                </div>
              )}
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    Rol de Usuario *
                  </label>
                  <SelectorValidado
                    name="id_rol"
                    className="form-select form-select-sm"
                    value={formularioEdicion.id_rol}
                    disabled={ultimoAdministrador}
                    onChange={(e) => fijarFormularioEdicion({ ...formularioEdicion, id_rol: e.target.value })}
                    required
                  >
                    {roles.map((r) => (
                      <option key={r.id_rol} value={r.id_rol}>
                        {r.nombre}
                      </option>
                    ))}
                  </SelectorValidado>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    N° de Documento *
                  </label>
                  <EntradaValidada
                    name="numero_documento"
                    tipoDocumentoElegido={abreviaturaDocumento(tiposDocumento, usuarioEnEdicion.id_tipo_documento)}
                    type="text"
                    className="form-control form-control-sm bg-light"
                    value={usuarioEnEdicion.numero_documento}
                    disabled
                    title="Campo bloqueado"
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Nombres *</label>
                  <EntradaValidada
                    name="nombres"
                    type="text"
                    className="form-control form-control-sm"
                    value={formularioEdicion.nombres}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, nombres: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Apellidos *</label>
                  <EntradaValidada
                    name="apellidos"
                    type="text"
                    className="form-control form-control-sm"
                    value={formularioEdicion.apellidos}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, apellidos: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    Nombre de Usuario *
                  </label>
                  <EntradaValidada
                    type="text"
                    className="form-control form-control-sm bg-light"
                    value={`@${usuarioEnEdicion.nom_usuario}`}
                    disabled
                    title="Campo bloqueado"
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">
                    Nueva Contraseña (Opcional)
                  </label>
                  <div className="input-group input-group-sm">
                    <EntradaValidada
                      name="contrasena"
                      type={verContrasenaEdicion ? 'text' : 'password'}
                      minLength={8}
                      autoComplete="new-password"
                      className="form-control"
                      placeholder="Dejar en blanco para conservar"
                      value={formularioEdicion.contrasena}
                      onChange={(e) =>
                        fijarFormularioEdicion({ ...formularioEdicion, contrasena: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="input-group-text bg-light text-muted"
                      aria-label={
                        verContrasenaEdicion ? 'Ocultar contraseña' : 'Mostrar contraseña'
                      }
                      onClick={() => fijarVerContrasenaEdicion(!verContrasenaEdicion)}
                    >
                      <i className={`bi ${verContrasenaEdicion ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                    </button>
                  </div>
                </div>
              </div>

              <div className="mb-2 p-3 bg-light rounded border">
                <label className="form-label small fw-bold mb-2">
                  Estado del Usuario *
                </label>
                <div className="form-check form-switch d-flex align-items-center gap-2">
                  <EntradaValidada
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="interruptorEstadoUsuario"
                    checked={formularioEdicion.estado}
                    disabled={ultimoAdministrador}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, estado: e.target.checked })
                    }
                  />
                  <label
                    className="form-check-label fw-bold"
                    htmlFor="interruptorEstadoUsuario"
                    style={{ color: formularioEdicion.estado ? '#248A44' : '#D9383A' }}
                  >
                    {formularioEdicion.estado ? 'ACTIVO' : 'INACTIVO'}
                  </label>
                </div>
                <small
                  className="text-muted d-block mt-1"
                  style={{ fontSize: '0.75rem' }}
                >
                  <i className="bi bi-info-circle me-1"></i>
                  Los usuarios inactivos no podrán iniciar sesión en la caja.
                </small>
              </div>
            </div>

            <div className="modal-footer bg-light px-4 py-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm px-3"
                disabled={guardando}
                onClick={() =>
                  solicitarAccion(
                    () => fijarMostrarEdicion(false),
                    JSON.stringify(formularioEdicion) !== JSON.stringify(edicionInicial),
                  )
                }
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="btn boton-granate btn-sm px-3"
              >
                Guardar Usuario
              </button>
            </div>
          </FormularioValidado>
        </div>
      </div>
    </div>
  );
}
