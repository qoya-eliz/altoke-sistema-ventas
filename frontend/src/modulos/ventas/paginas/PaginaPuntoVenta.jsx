import DialogoConfirmacion from '../../../componentes/DialogoConfirmacion.jsx';
import ModalComprobante from '../componentes/ModalComprobante.jsx';
import SelectorCliente from '../componentes/SelectorCliente.jsx';
import BuscadorProductos from '../componentes/BuscadorProductos.jsx';
import TablaCarrito from '../componentes/TablaCarrito.jsx';
import FormularioPago from '../componentes/FormularioPago.jsx';
import DialogoClientePuntoVenta from '../componentes/DialogoClientePuntoVenta.jsx';
import DialogoConfirmacionVenta from '../componentes/DialogoConfirmacionVenta.jsx';
import useVenta from '../ganchos/useVenta.js';
export default function PaginaPuntoVenta() {
  const {
    tiposDocumento,
    metodosPago,
    tiposComprobante,
    tipoDocumentoSeleccionado,
    fijarTipoDocumentoSeleccionado,
    numeroBuscado,
    fijarNumeroBuscado,
    clienteSeleccionado,
    fijarClienteSeleccionado,
    estadoBusquedaCliente,
    fijarEstadoBusquedaCliente,
    mostrarModalCliente,
    fijarMostrarModalCliente,
    formularioModalCliente,
    fijarFormularioModalCliente,
    errorModalCliente,
    fijarErrorModalCliente,
    consultaProducto,
    sugerencias,
    buscandoProductos,
    carrito,
    comprobanteSeleccionado,
    fijarComprobanteSeleccionado,
    metodoPagoSeleccionado,
    fijarMetodoPagoSeleccionado,
    montoRecibido,
    fijarMontoRecibido,
    mostrarConfirmacionVenta,
    fijarMostrarConfirmacionVenta,
    mostrarVaciarCarrito,
    fijarMostrarVaciarCarrito,
    ventaCompletada,
    fijarVentaCompletada,
    alertaError,
    fijarAlertaError,
    solicitarAccion,
    guardandoCliente,
    registrandoVenta,
    buscarCliente,
    registrarClienteDesdeVenta,
    buscarProducto,
    agregarAlCarrito,
    aumentarCantidad,
    disminuirCantidad,
    quitarDelCarrito,
    confirmarVaciadoCarrito,
    montoTotal,
    montoSubtotal,
    montoIgv,
    cantidadProductosCarrito,
    esPagoEfectivo,
    recibidoNumerico,
    vuelto,
    revisarCobro,
    confirmarVenta,
  } = useVenta();
  return (
    <div className="contenido-pagina">
      {alertaError && (
        <div
          className="alert alert-danger alert-dismissible fade show shadow-sm mb-3"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {alertaError}
          <button
            type="button"
            className="btn-close"
            onClick={() => fijarAlertaError('')}
          ></button>
        </div>
      )}

      <div className="row g-3">
        {/* PANEL IZQUIERDO: CLIENTE Y PRODUCTOS */}
        <div className="col-lg-8">
          {/* SECCIÓN 1: CLIENTE (Visual Reference 16) */}
          <SelectorCliente
            fijarErrorModalCliente={fijarErrorModalCliente}
            fijarMostrarModalCliente={fijarMostrarModalCliente}
            tipoDocumentoSeleccionado={tipoDocumentoSeleccionado}
            fijarTipoDocumentoSeleccionado={fijarTipoDocumentoSeleccionado}
            fijarClienteSeleccionado={fijarClienteSeleccionado}
            fijarEstadoBusquedaCliente={fijarEstadoBusquedaCliente}
            tiposDocumento={tiposDocumento}
            numeroBuscado={numeroBuscado}
            fijarNumeroBuscado={fijarNumeroBuscado}
            buscarCliente={buscarCliente}
            clienteSeleccionado={clienteSeleccionado}
            estadoBusquedaCliente={estadoBusquedaCliente}
          />

          {/* SECCIÓN 2: PRODUCTOS Y CARRITO */}
          <div className="tarjeta-contenido">
            {/* Buscador de productos con autocomplete */}
            <BuscadorProductos
              consultaProducto={consultaProducto}
              buscarProducto={buscarProducto}
              buscandoProductos={buscandoProductos}
              sugerencias={sugerencias}
              agregarAlCarrito={agregarAlCarrito}
            />

            {/* Tabla del Carrito */}
            <TablaCarrito
              carrito={carrito}
              disminuirCantidad={disminuirCantidad}
              aumentarCantidad={aumentarCantidad}
              quitarDelCarrito={quitarDelCarrito}
            />

            {/* Barra Inferior del Carrito */}
            <div className="d-flex justify-content-between align-items-center pt-2 border-top">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => fijarMostrarVaciarCarrito(true)}
                disabled={carrito.length === 0}
              >
                <i className="bi bi-trash me-1"></i>
                Limpiar carrito
              </button>
              <div className="d-flex align-items-center gap-2">
                <span className="small text-muted">Total de productos:</span>
                <span className="badge bg-light text-dark border fs-6 px-3 py-1 fw-bold">
                  {cantidadProductosCarrito}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* PANEL DERECHO: RESUMEN DE VENTA Y COBRO */}
        <FormularioPago
          montoSubtotal={montoSubtotal}
          montoIgv={montoIgv}
          montoTotal={montoTotal}
          tiposComprobante={tiposComprobante}
          comprobanteSeleccionado={comprobanteSeleccionado}
          fijarComprobanteSeleccionado={fijarComprobanteSeleccionado}
          metodosPago={metodosPago}
          metodoPagoSeleccionado={metodoPagoSeleccionado}
          fijarMetodoPagoSeleccionado={fijarMetodoPagoSeleccionado}
          esPagoEfectivo={esPagoEfectivo}
          carrito={carrito}
          montoRecibido={montoRecibido}
          fijarMontoRecibido={fijarMontoRecibido}
          vuelto={vuelto}
          revisarCobro={revisarCobro}
        />
      </div>

      {/* MODAL 1: REGISTRAR NUEVO CLIENTE DESDE POS (Visual Reference 17) */}
      {mostrarModalCliente && (
        <DialogoClientePuntoVenta
          guardandoCliente={guardandoCliente}
          solicitarAccion={solicitarAccion}
          fijarMostrarModalCliente={fijarMostrarModalCliente}
          formularioModalCliente={formularioModalCliente}
          errorModalCliente={errorModalCliente}
          fijarErrorModalCliente={fijarErrorModalCliente}
          registrarClienteDesdeVenta={registrarClienteDesdeVenta}
          fijarFormularioModalCliente={fijarFormularioModalCliente}
          tiposDocumento={tiposDocumento}
        />
      )}

      {/* MODAL 2: CONFIRMAR VENTA */}
      {mostrarConfirmacionVenta && (
        <DialogoConfirmacionVenta
          registrandoVenta={registrandoVenta}
          fijarMostrarConfirmacionVenta={fijarMostrarConfirmacionVenta}
          carrito={carrito}
          esPagoEfectivo={esPagoEfectivo}
          recibidoNumerico={recibidoNumerico}
          vuelto={vuelto}
          clienteSeleccionado={clienteSeleccionado}
          comprobanteSeleccionado={comprobanteSeleccionado}
          cantidadProductosCarrito={cantidadProductosCarrito}
          metodosPago={metodosPago}
          metodoPagoSeleccionado={metodoPagoSeleccionado}
          montoTotal={montoTotal}
          confirmarVenta={confirmarVenta}
        />
      )}

      {/* MODAL 3: LIMPIAR CARRITO CONFIRMACIÓN */}
      <DialogoConfirmacion
        estaAbierto={mostrarVaciarCarrito}
        titulo="Vaciar orden"
        icono="bi-cart3"
        textoConfirmar="Vaciar orden"
        alCancelar={() => fijarMostrarVaciarCarrito(false)}
        alConfirmar={confirmarVaciadoCarrito}
      >
        ¿Vaciar la orden de venta?
      </DialogoConfirmacion>

      {/* MODAL 4: TICKET TÉRMICO 80MM (Visual Reference 18) */}
      {ventaCompletada && (
        <ModalComprobante venta={ventaCompletada} alCerrar={() => fijarVentaCompletada(null)} />
      )}
    </div>
  );
}
