import { DOCUMENTO_GENERICO, CLIENTE_GENERICO } from '../../utilidades/comunes/catalogo-validaciones.js';
import CampoNombreCliente from './CampoNombreCliente.jsx';
import { abreviaturaDocumento } from '../../utilidades/validacionCampos.js';
import {
  EntradaValidada,
  SelectorValidado,
  FormularioValidado,
} from '../../componentes/CamposValidados.jsx';
export default function FormularioCliente({
  modo,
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
  fijarMostrarEdicion,
  formularioEdicion,
  edicionInicial,
  enviarEdicion,
  clienteEnEdicion,
  fijarFormularioEdicion,
}) {
  const clienteProtegido = clienteEnEdicion?.numero_documento === DOCUMENTO_GENERICO;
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
              REGISTRAR NUEVO CLIENTE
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
                Ingresa los datos para registrar un cliente en la base de datos.
              </p>

              {errorModal && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Tipo de Documento *</label>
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

              <CampoNombreCliente
                nombreTipo={abreviaturaDocumento(tiposDocumento, formularioRegistro.id_tipo_documento)}
                value={formularioRegistro.nombre_razon_social}
                onChange={(e) =>
                  fijarFormularioRegistro({ ...formularioRegistro, nombre_razon_social: e.target.value })
                }
              />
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
                Guardar Cliente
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
              EDITAR DATOS DEL CLIENTE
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
                Modifica la información general o cambia el estado operativo del cliente.
              </p>

              {errorModal && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    Tipo de Documento *
                  </label>
                  <EntradaValidada
                    name="tipo_documento"
                    type="text"
                    className="form-control form-control-sm bg-light"
                    value={clienteEnEdicion.tipo_documento}
                    disabled
                    title="Campo bloqueado según especificación"
                  />
                </div>

                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    N° de Documento *
                  </label>
                  <EntradaValidada
                    name="numero_documento"
                    tipoDocumentoElegido={abreviaturaDocumento(tiposDocumento, clienteEnEdicion.id_tipo_documento)}
                    type="text"
                    className="form-control form-control-sm bg-light"
                    value={clienteEnEdicion.numero_documento}
                    disabled
                    title="Campo bloqueado según especificación"
                  />
                </div>
              </div>

              {clienteProtegido && (
                <div className="alert alert-info small" role="status">
                  {CLIENTE_GENERICO} es un registro protegido. Su nombre, documento y estado se conservan para las ventas del POS.
                </div>
              )}
              <CampoNombreCliente
                nombreTipo={clienteEnEdicion.tipo_documento}
                value={formularioEdicion.nombre_razon_social}
                disabled={clienteProtegido}
                onChange={(e) =>
                  fijarFormularioEdicion({ ...formularioEdicion, nombre_razon_social: e.target.value })
                }
              />

              <div className="mb-3 p-3 bg-light rounded border">
                <label className="form-label small fw-bold mb-2">
                  Estado del Cliente *
                </label>
                <div className="form-check form-switch d-flex align-items-center gap-2">
                  <EntradaValidada
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="interruptorEstadoCliente"
                    checked={formularioEdicion.estado}
                    disabled={clienteProtegido}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, estado: e.target.checked })
                    }
                  />
                  <label
                    className="form-check-label fw-bold"
                    htmlFor="interruptorEstadoCliente"
                    style={{ color: formularioEdicion.estado ? '#248A44' : '#D9383A' }}
                  >
                    {formularioEdicion.estado ? 'ACTIVO' : 'INACTIVO'}
                  </label>
                </div>
                <small
                  className="text-muted d-block mt-1"
                  style={{ fontSize: '0.75rem' }}
                >
                  Si el cliente se inhabilita, no podrá realizar nuevas compras en el
                  sistema.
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
                disabled={guardando || clienteProtegido}
                className="btn boton-granate btn-sm px-3"
              >
                Actualizar Cliente
              </button>
            </div>
          </FormularioValidado>
        </div>
      </div>
    </div>
  );
}
