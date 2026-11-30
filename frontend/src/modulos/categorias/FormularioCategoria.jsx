import { campoServidor } from '../../utilidades/validacionCampos.js';
import {
  EntradaValidada,
  AreaTextoValidada,
  FormularioValidado,
} from '../../componentes/CamposValidados.jsx';
export default function FormularioCategoria({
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
  fijarMostrarEdicion,
  formularioEdicion,
  edicionInicial,
  enviarEdicion,
  fijarFormularioEdicion,
}) {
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
              <i className="bi bi-collection me-2"></i>
              REGISTRAR CATEGORÍA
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
                Ingresa los datos para clasificar los productos del inventario.
              </p>

              {errorModal && !campoServidor(errorModal) && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-bold">
                  Nombre de la categoría *
                </label>
                <EntradaValidada
                  name="nombre"
                  tipoNombre="categoria"
                  maxLength={100}
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Ej. Bebidas y Licores"
                  value={formularioRegistro.nombre}
                  onChange={(e) =>
                    fijarFormularioRegistro({ ...formularioRegistro, nombre: e.target.value })
                  }
                  required
                />
              </div>

              <div className="mb-2">
                <label className="form-label small fw-bold">Descripción</label>
                <AreaTextoValidada
                  name="descripcion"
                  className="form-control form-control-sm"
                  rows="3"
                  placeholder="Ingresa una breve descripción de la categoría..."
                  value={formularioRegistro.descripcion}
                  onChange={(e) =>
                    fijarFormularioRegistro({ ...formularioRegistro, descripcion: e.target.value })
                  }
                ></AreaTextoValidada>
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
                Guardar y Asociar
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
              EDITAR DATOS DE CATEGORÍA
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
                Editar los datos para clasificar los productos del inventario.
              </p>

              {errorModal && !campoServidor(errorModal) && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="mb-3">
                <label className="form-label small fw-bold">
                  Nombre de la categoría *
                </label>
                <EntradaValidada
                  name="nombre"
                  tipoNombre="categoria"
                  maxLength={100}
                  type="text"
                  className="form-control form-control-sm"
                  value={formularioEdicion.nombre}
                  onChange={(e) => fijarFormularioEdicion({ ...formularioEdicion, nombre: e.target.value })}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Descripción</label>
                <AreaTextoValidada
                  name="descripcion"
                  className="form-control form-control-sm"
                  rows="3"
                  value={formularioEdicion.descripcion}
                  onChange={(e) =>
                    fijarFormularioEdicion({ ...formularioEdicion, descripcion: e.target.value })
                  }
                ></AreaTextoValidada>
              </div>

              <div className="mb-2 p-3 bg-light rounded border">
                <label className="form-label small fw-bold mb-2">
                  Estado de la Categoría *
                </label>
                <div className="form-check form-switch d-flex align-items-center gap-2">
                  <EntradaValidada
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="interruptorEstadoCategoria"
                    checked={formularioEdicion.estado}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, estado: e.target.checked })
                    }
                  />
                  <label
                    className="form-check-label fw-bold"
                    htmlFor="interruptorEstadoCategoria"
                    style={{ color: formularioEdicion.estado ? '#248A44' : '#D9383A' }}
                  >
                    {formularioEdicion.estado ? 'ACTIVO' : 'INACTIVO'}
                  </label>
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
                Actualizar datos
              </button>
            </div>
          </FormularioValidado>
        </div>
      </div>
    </div>
  );
}
