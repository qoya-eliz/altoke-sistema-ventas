import CampoNombreCliente from '../../clientes/CampoNombreCliente.jsx';
import { abreviaturaDocumento } from '../../../utilidades/validacionCampos.js';
import {
  EntradaValidada,
  SelectorValidado,
  FormularioValidado,
} from '../../../componentes/CamposValidados.jsx';
export default function DialogoClientePuntoVenta({
  guardandoCliente,
  solicitarAccion,
  fijarMostrarModalCliente,
  formularioModalCliente,
  errorModalCliente,
  fijarErrorModalCliente,
  registrarClienteDesdeVenta,
  fijarFormularioModalCliente,
  tiposDocumento,
}) {
  return (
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
              disabled={guardandoCliente}
              onClick={() =>
                solicitarAccion(
                  () => fijarMostrarModalCliente(false),
                  String(formularioModalCliente.id_tipo_documento) !== '1' ||
                    Object.entries(formularioModalCliente).some(
                      ([clave, valor]) =>
                        clave !== 'id_tipo_documento' && String(valor).trim(),
                    ),
                )
              }
            ></button>
          </div>

          <FormularioValidado
            ocupado={guardandoCliente}
            errorServidor={errorModalCliente}
            onChangeCapture={() => fijarErrorModalCliente('')}
            onSubmit={registrarClienteDesdeVenta}
          >
            <div className="modal-body p-4">
              <p className="text-muted small mb-3">
                Ingresa los datos para registrar y asociar al cliente a la venta actual.
              </p>

              {errorModalCliente && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModalCliente}</div>
                </div>
              )}

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Tipo de Documento *</label>
                  <SelectorValidado
                    name="id_tipo_documento"
                    className="form-select form-select-sm"
                    value={formularioModalCliente.id_tipo_documento}
                    onChange={(e) =>
                      fijarFormularioModalCliente({
                        ...formularioModalCliente,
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
                    tipoDocumentoElegido={abreviaturaDocumento(tiposDocumento, formularioModalCliente.id_tipo_documento)}
                    type="text"
                    className="form-control form-control-sm"
                    value={formularioModalCliente.numero_documento}
                    onChange={(e) =>
                      fijarFormularioModalCliente({
                        ...formularioModalCliente,
                        numero_documento: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>

              <CampoNombreCliente
                nombreTipo={abreviaturaDocumento(tiposDocumento, formularioModalCliente.id_tipo_documento)}
                value={formularioModalCliente.nombre_razon_social}
                onChange={(e) =>
                  fijarFormularioModalCliente({
                    ...formularioModalCliente,
                    nombre_razon_social: e.target.value,
                  })
                }
              />

              <div className="alert alert-light border small text-muted mb-0">
                <i className="bi bi-info-circle me-1 text-primary"></i>
                El cliente registrado se asociará automáticamente a la venta en curso.
              </div>
            </div>

            <div className="modal-footer bg-light px-4 py-3 d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm px-3"
                disabled={guardandoCliente}
                onClick={() =>
                  solicitarAccion(
                    () => fijarMostrarModalCliente(false),
                    String(formularioModalCliente.id_tipo_documento) !== '1' ||
                      Object.entries(formularioModalCliente).some(
                        ([clave, valor]) =>
                          clave !== 'id_tipo_documento' && String(valor).trim(),
                      ),
                  )
                }
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoCliente}
                className="btn boton-granate btn-sm px-3"
              >
                Guardar y Asociar
              </button>
            </div>
          </FormularioValidado>
        </div>
      </div>
    </div>
  );
}
