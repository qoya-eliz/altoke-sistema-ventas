import { campoServidor } from '../../utilidades/validacionCampos.js';
import { errorStockMinimo } from '../../utilidades/comunes/catalogo-validaciones.js';
import {
  EntradaValidada,
  SelectorValidado,
  AreaTextoValidada,
  FormularioValidado,
} from '../../componentes/CamposValidados.jsx';
export default function FormularioProducto({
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
  categorias,
  fijarMostrarEdicion,
  formularioEdicion,
  edicionInicial,
  enviarEdicion,
  fijarFormularioEdicion,
  codigoInterno,
  tieneVentas,
}) {
  // El mínimo no puede superar al stock; al editar solo si alguno cambió.
  const avisoRegistro = errorStockMinimo(formularioRegistro.stock_minimo, formularioRegistro.stock);
  const cambioStock = String(formularioEdicion.stock) !== String(edicionInicial.stock)
    || String(formularioEdicion.stock_minimo) !== String(edicionInicial.stock_minimo);
  const avisoEdicion = cambioStock
    ? errorStockMinimo(formularioEdicion.stock_minimo, formularioEdicion.stock)
    : '';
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
              <i className="bi bi-box-seam me-2"></i>
              REGISTRAR NUEVO PRODUCTO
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
                Ingresa los datos para registrar un nuevo producto en el catálogo.
              </p>

              {errorModal && !campoServidor(errorModal) && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Código de Barras *</label>
                  <EntradaValidada
                    name="codigo_barras"
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="13 dígitos EAN-13"
                    value={formularioRegistro.codigo_barras}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, codigo_barras: e.target.value })
                    }
                    required
                  />
                  <div className="form-text">
                    El código interno (ALT-NNNN) se genera automáticamente.
                  </div>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">
                    Nombre del Producto *
                  </label>
                  <EntradaValidada
                    name="nombre"
                    tipoNombre="producto"
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Ej. Coca-Cola Original 600ml"
                    value={formularioRegistro.nombre}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, nombre: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Categoría *</label>
                  <SelectorValidado
                    name="id_categoria"
                    className="form-select form-select-sm"
                    value={formularioRegistro.id_categoria}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, id_categoria: e.target.value })
                    }
                    required
                  >
                    <option value="" disabled>Seleccione una categoría activa</option>
                    {categorias.map((c) => (
                      <option key={c.id_categoria} value={c.id_categoria}>
                        {c.nombre}
                      </option>
                    ))}
                  </SelectorValidado>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">
                    Precio de Venta (S/) *
                  </label>
                  <EntradaValidada
                    name="precio_venta"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control form-control-sm"
                    placeholder="Ej. 3.80"
                    value={formularioRegistro.precio_venta}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, precio_venta: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Stock Inicial *</label>
                  <EntradaValidada
                    name="stock"
                    type="number"
                    min="0"
                    className="form-control form-control-sm"
                    placeholder="Ej: 50"
                    value={formularioRegistro.stock}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, stock: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Stock Mínimo *</label>
                  <EntradaValidada
                    name="stock_minimo"
                    type="number"
                    min="0"
                    className="form-control form-control-sm"
                    placeholder="Ej:5"
                    value={formularioRegistro.stock_minimo}
                    onChange={(e) =>
                      fijarFormularioRegistro({ ...formularioRegistro, stock_minimo: e.target.value })
                    }
                    required
                  />
                  {avisoRegistro && (
                    <div className="error-campo invalid-feedback d-block" role="alert">{avisoRegistro}</div>
                  )}
                </div>
              </div>

              <div className="mb-2">
                <label className="form-label small fw-bold">Descripción (Opcional)</label>
                <AreaTextoValidada
                  name="descripcion"
                  className="form-control form-control-sm"
                  rows="2"
                  placeholder="Presentación, características..."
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
                disabled={guardando || Boolean(avisoRegistro)}
                className="btn boton-granate btn-sm px-3"
              >
                Guardar Producto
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
              EDITAR DATOS DEL PRODUCTO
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
                Modifica los detalles del producto para actualizar el catálogo e
                inventario.
              </p>

              {errorModal && !campoServidor(errorModal) && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
                  <i className="bi bi-exclamation-octagon-fill flex-shrink-0"></i>
                  <div>{errorModal}</div>
                </div>
              )}

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Código de Barras *</label>
                  <EntradaValidada
                    name="codigo_barras"
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="13 dígitos EAN-13"
                    value={formularioEdicion.codigo_barras}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, codigo_barras: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Código interno</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={codigoInterno || ''}
                    readOnly
                    disabled
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">
                    Nombre del Producto *
                  </label>
                  <EntradaValidada
                    name="nombre"
                    tipoNombre="producto"
                    type="text"
                    className="form-control form-control-sm"
                    value={formularioEdicion.nombre}
                    onChange={(e) => fijarFormularioEdicion({ ...formularioEdicion, nombre: e.target.value })}
                    readOnly={tieneVentas}
                    disabled={tieneVentas}
                    required
                  />
                  {tieneVentas && (
                    <small className="text-muted d-block mt-1">
                      Bloqueado: el producto ya tiene ventas registradas
                    </small>
                  )}
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Categoría *</label>
                  <SelectorValidado
                    name="id_categoria"
                    className="form-select form-select-sm"
                    value={formularioEdicion.id_categoria}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, id_categoria: e.target.value })
                    }
                    required
                  >
                    <option value="" disabled>Seleccione una categoría activa</option>
                    {categorias.map((c) => (
                      <option key={c.id_categoria} value={c.id_categoria}>
                        {c.nombre}
                      </option>
                    ))}
                  </SelectorValidado>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">
                    Precio de Venta (S/) *
                  </label>
                  <EntradaValidada
                    name="precio_venta"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="form-control form-control-sm"
                    value={formularioEdicion.precio_venta}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, precio_venta: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Stock Actual *</label>
                  <EntradaValidada
                    name="stock"
                    type="number"
                    min="0"
                    className="form-control form-control-sm"
                    value={formularioEdicion.stock}
                    onChange={(e) => fijarFormularioEdicion({ ...formularioEdicion, stock: e.target.value })}
                    required
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Stock Mínimo *</label>
                  <EntradaValidada
                    name="stock_minimo"
                    type="number"
                    min="0"
                    className="form-control form-control-sm"
                    value={formularioEdicion.stock_minimo}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, stock_minimo: e.target.value })
                    }
                    required
                  />
                  {avisoEdicion && (
                    <div className="error-campo invalid-feedback d-block" role="alert">{avisoEdicion}</div>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-bold">Descripción (Opcional)</label>
                <AreaTextoValidada
                  name="descripcion"
                  className="form-control form-control-sm"
                  rows="2"
                  value={formularioEdicion.descripcion}
                  onChange={(e) =>
                    fijarFormularioEdicion({ ...formularioEdicion, descripcion: e.target.value })
                  }
                ></AreaTextoValidada>
              </div>

              <div className="mb-2 p-3 bg-light rounded border">
                <label className="form-label small fw-bold mb-2">
                  Estado del Producto *
                </label>
                <div className="form-check form-switch d-flex align-items-center gap-2">
                  <EntradaValidada
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="interruptorEstadoProducto"
                    checked={formularioEdicion.estado}
                    onChange={(e) =>
                      fijarFormularioEdicion({ ...formularioEdicion, estado: e.target.checked })
                    }
                  />
                  <label
                    className="form-check-label fw-bold"
                    htmlFor="interruptorEstadoProducto"
                    style={{ color: formularioEdicion.estado ? '#248A44' : '#D9383A' }}
                  >
                    {formularioEdicion.estado ? 'ACTIVO' : 'INACTIVO'}
                  </label>
                </div>
                <small
                  className="text-muted d-block mt-1"
                  style={{ fontSize: '0.75rem' }}
                >
                  Si el producto está inactivo, no aparecerá en la lista de ventas ni en
                  el catálogo de caja.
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
                disabled={guardando || Boolean(avisoEdicion)}
                className="btn boton-granate btn-sm px-3"
              >
                Actualizar Producto
              </button>
            </div>
          </FormularioValidado>
        </div>
      </div>
    </div>
  );
}
