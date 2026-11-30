import { formatearSoles } from '../../../utilidades/comunes/formatos.js';
export default function DialogoConfirmacionVenta({
  registrandoVenta,
  fijarMostrarConfirmacionVenta,
  carrito,
  esPagoEfectivo,
  recibidoNumerico,
  vuelto,
  clienteSeleccionado,
  comprobanteSeleccionado,
  cantidadProductosCarrito,
  metodosPago,
  metodoPagoSeleccionado,
  montoTotal,
  confirmarVenta,
}) {
  return (
    <div
      className="modal fade show d-block altoke-confirmacion-venta"
      tabIndex="-1"
      style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div
          className="modal-content border-0 shadow-lg"
          style={{ borderRadius: '16px' }}
        >
          <div className="modal-header cabecera-ventana altoke-confirmacion-cabecera d-flex justify-content-between align-items-center">
            <h5 className="modal-title m-0">
              <i className="bi bi-receipt" aria-hidden="true"></i>
              Confirmar venta
            </h5>
            <button
              type="button"
              className="btn-close altoke-ventana-cerrar"
              aria-label="Cerrar ventana"
              disabled={registrandoVenta}
              onClick={() => fijarMostrarConfirmacionVenta(false)}
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>
          </div>

          <div className="modal-body p-4">
            <div className="table-responsive mb-3">
              <table className="table table-sm">
                <caption className="caption-top">Productos de la venta</caption>
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cantidad</th>
                    <th className="text-end">Importe</th>
                  </tr>
                </thead>
                <tbody>
                  {carrito.map((articulo) => (
                    <tr key={articulo.id_producto}>
                      <td>{articulo.nombre}</td>
                      <td>{articulo.cantidad}</td>
                      <td className="text-end">{formatearSoles(articulo.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {esPagoEfectivo && (
              <div className="d-flex justify-content-between small mb-3">
                <span>Recibido: {formatearSoles(recibidoNumerico)}</span>
                <span>Vuelto: {formatearSoles(vuelto)}</span>
              </div>
            )}
            <p className="text-muted small mb-3">
              ¿Deseas finalizar la venta y generar el comprobante correspondiente?
            </p>

            <div className="p-3 bg-light rounded border mb-3">
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Cliente:</span>
                <span className="fw-bold">{clienteSeleccionado?.nombre_razon_social}</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Comprobante:</span>
                <span className="badge bg-secondary">
                  {comprobanteSeleccionado === '2' ? 'Factura' : 'Boleta'}
                </span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Total Ítems:</span>
                <span className="fw-bold">{cantidadProductosCarrito} unidades</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Método de Pago:</span>
                <span className="fw-bold">
                  {
                    metodosPago.find(
                      (m) => String(m.id_metodo_pago) === metodoPagoSeleccionado,
                    )?.nombre
                  }
                </span>
              </div>
              <hr className="my-2" />
              <div className="d-flex justify-content-between align-items-center">
                <span className="fw-bold text-dark">Total a Cobrar:</span>
                <span className="fw-bold fs-5 text-success">
                  {formatearSoles(montoTotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="modal-footer bg-light px-4 py-3 d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn altoke-ventana-secundario"
              onClick={() => fijarMostrarConfirmacionVenta(false)}
              disabled={registrandoVenta}
            >
              Regresar
            </button>
            <button
              type="button"
              className="btn altoke-ventana-primario"
              onClick={confirmarVenta}
              disabled={registrandoVenta}
            >
              {registrandoVenta ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2"></span>
                  Procesando...
                </>
              ) : (
                'Finalizar'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
