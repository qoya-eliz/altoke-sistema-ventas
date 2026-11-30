import { formatearSoles } from '../../../utilidades/comunes/formatos.js';
import { DOCUMENTO_GENERICO, MENSAJES } from '../../../utilidades/comunes/catalogo-validaciones.js';
import { obtenerCatalogos } from '../../../api/catalogos.api.js';
import apiClientes from '../../clientes/clientes.api.js';
import apiProductos from '../../productos/productos.api.js';
import apiVentas from '../ventas.api.js';
import useCarrito from './useCarrito.js';
import {
  useGuardiaNavegacion,
  useCambiosSinGuardar,
} from '../../../ganchos/useCambiosSinGuardar.js';
import { reglaPorTipo, abreviaturaDocumento, errorValor, reglaCampo, errorRuc } from '../../../utilidades/validacionCampos.js';
import { useState, useEffect, useRef } from 'react';

export default function useVenta() {
  const {
    carrito,
    fijarCarrito,
    disminuirCantidad,
    quitarDelCarrito,
    montoTotal,
    montoSubtotal,
    montoIgv,
    cantidadProductosCarrito,
  } = useCarrito();
  // Catálogos
  const [tiposDocumento, fijarTiposDocumento] = useState([]);
  const [metodosPago, fijarMetodosPago] = useState([]);
  const [tiposComprobante, fijarTiposComprobante] = useState([]);

  // Estado del Cliente en Venta
  const [tipoDocumentoSeleccionado, fijarTipoDocumentoSeleccionado] = useState('1'); // DNI
  const [numeroBuscado, fijarNumeroBuscado] = useState(DOCUMENTO_GENERICO);
  const [clienteSeleccionado, fijarClienteSeleccionado] = useState(null);
  const [estadoBusquedaCliente, fijarEstadoBusquedaCliente] = useState('');

  // Modal Nuevo Cliente desde POS (Visual Reference 17)
  const [mostrarModalCliente, fijarMostrarModalCliente] = useState(false);
  const [formularioModalCliente, fijarFormularioModalCliente] = useState({
    id_tipo_documento: '1',
    numero_documento: '',
    nombre_razon_social: '',
  });
  const [errorModalCliente, fijarErrorModalCliente] = useState('');

  // Autocomplete y Búsqueda de Productos
  const [consultaProducto, fijarConsultaProducto] = useState('');
  const [sugerencias, fijarSugerencias] = useState([]);
  const [buscandoProductos, fijarBuscandoProductos] = useState(false);

  // Carrito de Compras

  // Resumen y Pago
  const [comprobanteSeleccionado, fijarComprobanteSeleccionado] = useState('1'); // Boleta
  const [metodoPagoSeleccionado, fijarMetodoPagoSeleccionado] = useState('1'); // Efectivo
  const [montoRecibido, fijarMontoRecibido] = useState('');

  // Temporizador de atención de venta (en segundos)
  const [inicioAtencion, fijarInicioAtencion] = useState(null);

  // Si el carrito queda vacío, la atención vuelve a empezar.
  const lineasPrevias = useRef(0);
  useEffect(() => {
    if (lineasPrevias.current > 0 && carrito.length === 0) {
      fijarInicioAtencion(null);
    }
    lineasPrevias.current = carrito.length;
  }, [carrito.length]);

  // Modales de Confirmación
  const [mostrarConfirmacionVenta, fijarMostrarConfirmacionVenta] = useState(false);
  const [mostrarVaciarCarrito, fijarMostrarVaciarCarrito] = useState(false);
  const [ventaCompletada, fijarVentaCompletada] = useState(null);

  // Alertas
  const [alertaError, fijarAlertaError] = useState('');
  const bloqueoVenta = useRef(false);
  const idOperacion = useRef(null);
  const secuenciaBusqueda = useRef(0);
  const bloqueoCliente = useRef(false);
  const { solicitarAccion } = useGuardiaNavegacion();
  useCambiosSinGuardar(
    mostrarModalCliente &&
      Object.entries(formularioModalCliente).some(
        ([clave, valor]) => clave !== 'id_tipo_documento' && String(valor).trim(),
      ),
    'Registro de cliente',
  );
  const [guardandoCliente, fijarGuardandoCliente] = useState(false);
  const [confirmacionPendiente, fijarConfirmacionPendiente] = useState(false);
  const [registrandoVenta, fijarRegistrandoVenta] = useState(false);
  useCambiosSinGuardar(
    carrito.length > 0 || registrandoVenta,
    confirmacionPendiente ? 'Cobro pendiente de confirmación' : 'Orden de venta',
  );

  async function cargarCatalogos() {
    try {
      const resp = await obtenerCatalogos();
      const listaCategorias = resp.data?.datos || {};
      fijarTiposDocumento(listaCategorias.tipos_documento || []);
      fijarMetodosPago(listaCategorias.metodos_pago || []);
      fijarTiposComprobante(listaCategorias.tipos_comprobante || []);
      const generico = await apiClientes.buscar(`?numero=${DOCUMENTO_GENERICO}&id_tipo=1`);
      fijarClienteSeleccionado(generico.data.datos || null);
    } catch (err) {
      fijarAlertaError(err.message || 'No se pudieron cargar los datos del POS.');
    }
  }

  // Buscar Cliente por Tipo y Número
  const buscarCliente = async () => {
    fijarEstadoBusquedaCliente('');
    fijarAlertaError('');
    const tipoDocumento = abreviaturaDocumento(tiposDocumento, tipoDocumentoSeleccionado);
    if (!reglaPorTipo(tipoDocumento)) {
      fijarEstadoBusquedaCliente(MENSAJES.tipoDocumentoInvalido);
      return;
    }
    const errorDocumento = errorValor(
      numeroBuscado,
      reglaCampo('numeroBuscado', { tipoDocumentoElegido: tipoDocumento }),
      true,
    );
    if (errorDocumento) {
      fijarEstadoBusquedaCliente(errorDocumento);
      return;
    }
    if (!inicioAtencion) {
      fijarInicioAtencion(new Date());
    }

    try {
      const resp = await apiClientes.buscar(
        `?numero=${encodeURIComponent(numeroBuscado.trim())}&id_tipo=${tipoDocumentoSeleccionado}`,
      );
      if (resp.data?.encontrado && resp.data?.datos) {
        fijarClienteSeleccionado(resp.data.datos);
        fijarEstadoBusquedaCliente('✓ Cliente verificado');
      } else {
        fijarClienteSeleccionado(null);
        fijarEstadoBusquedaCliente('Cliente no registrado');
      }
    } catch (err) {
      fijarClienteSeleccionado(null);
      fijarEstadoBusquedaCliente(err.message || 'Error en búsqueda');
    }
  };

  // Guardar nuevo cliente desde modal POS y asociarlo de inmediato
  const registrarClienteDesdeVenta = async (e) => {
    e.preventDefault();
    fijarErrorModalCliente('');
    if (bloqueoCliente.current) {
      return;
    }
    bloqueoCliente.current = true;
    fijarGuardandoCliente(true);
    try {
      const resp = await apiClientes.crear(formularioModalCliente);
      const clienteNuevo = resp.data?.datos;
      fijarClienteSeleccionado(clienteNuevo);
      fijarNumeroBuscado(clienteNuevo.numero_documento);
      fijarTipoDocumentoSeleccionado(String(clienteNuevo.id_tipo_documento));
      fijarMostrarModalCliente(false);
      fijarEstadoBusquedaCliente('✓ Cliente registrado y asociado');
      fijarFormularioModalCliente({
        id_tipo_documento: '1',
        numero_documento: '',
        nombre_razon_social: '',
      });
    } catch (err) {
      fijarErrorModalCliente(err.message || 'Error al registrar cliente.');
    } finally {
      bloqueoCliente.current = false;
      fijarGuardandoCliente(false);
    }
  };

  // Autocomplete reactivo de productos al escribir
  const buscarProducto = async (valor) => {
    const secuencia = ++secuenciaBusqueda.current;
    fijarConsultaProducto(valor);
    if (!valor || valor.trim().length === 0) {
      fijarSugerencias([]);
      return;
    }

    fijarBuscandoProductos(true);
    try {
      const resp = await apiProductos.buscarPuntoVenta(
        `?termino=${encodeURIComponent(valor.trim())}`,
      );
      if (secuencia === secuenciaBusqueda.current) {
        fijarSugerencias(resp.data?.datos || []);
      }
    } catch (err) {
      if (secuencia === secuenciaBusqueda.current) {
        fijarSugerencias([]);
        fijarAlertaError(err.message || 'No se pudo buscar el producto.');
      }
    } finally {
      if (secuencia === secuenciaBusqueda.current) {
        fijarBuscandoProductos(false);
      }
    }
  };

  // Agregar producto al carrito
  const agregarAlCarrito = (producto, iniciadoEn) => {
    if (producto.stock <= 0) {
      fijarAlertaError(`El producto '${producto.nombre}' no tiene stock disponible.`);
      return;
    }

    fijarAlertaError('');
    if (!inicioAtencion) {
      fijarInicioAtencion(iniciadoEn);
    }
    fijarCarrito((carritoPrevio) => {
      const existente = carritoPrevio.find((articulo) => articulo.id_producto === producto.id_producto);
      if (existente) {
        if (existente.cantidad + 1 > producto.stock) {
          fijarAlertaError(
            `No puedes agregar más unidades de '${producto.nombre}'. Stock máximo alcanzado (${producto.stock}).`,
          );
          return carritoPrevio;
        }
        return carritoPrevio.map((articulo) =>
          articulo.id_producto === producto.id_producto
            ? {
                ...articulo,
                cantidad: articulo.cantidad + 1,
                subtotal: parseFloat(
                  ((articulo.cantidad + 1) * articulo.precio_venta).toFixed(2),
                ),
              }
            : articulo,
        );
      } else {
        return [
          ...carritoPrevio,
          {
            id_producto: producto.id_producto,
            cod_producto: producto.cod_producto,
            nombre: producto.nombre,
            precio_venta: parseFloat(producto.precio_venta),
            stock: producto.stock,
            cantidad: 1,
            subtotal: parseFloat(Number(producto.precio_venta).toFixed(2)),
          },
        ];
      }
    });

    fijarConsultaProducto('');
    ++secuenciaBusqueda.current;
    fijarSugerencias([]);
  };

  // Incrementar cantidad
  const aumentarCantidad = (id_producto) => {
    fijarCarrito((carritoPrevio) =>
      carritoPrevio.map((articulo) => {
        if (articulo.id_producto === id_producto) {
          if (articulo.cantidad + 1 > articulo.stock) {
            fijarAlertaError(
              `Stock insuficiente para '${articulo.nombre}'. Disponible: ${articulo.stock}`,
            );
            return articulo;
          }
          const nuevaCantidad = articulo.cantidad + 1;
          return {
            ...articulo,
            cantidad: nuevaCantidad,
            subtotal: parseFloat((nuevaCantidad * articulo.precio_venta).toFixed(2)),
          };
        }
        return articulo;
      }),
    );
  };

  // Decrementar cantidad

  // Eliminar ítem del carrito

  // Vaciar carrito
  const confirmarVaciadoCarrito = () => {
    if (idOperacion.current?.sinConfirmar) {
      fijarAlertaError(
        'Existe un cobro pendiente de confirmación. Reinténtelo antes de iniciar otra venta.',
      );
      return;
    }
    idOperacion.current = null;
    fijarMontoRecibido('');
    fijarInicioAtencion(null);
    fijarCarrito([]);
    fijarMostrarVaciarCarrito(false);
    fijarAlertaError('');
  };

  // Cálculos contables en tiempo real

  // Vuelto
  const esPagoEfectivo = metodoPagoSeleccionado === '1'; // Efectivo
  const recibidoNumerico = parseFloat(montoRecibido) || 0;
  const vuelto = esPagoEfectivo
    ? Math.max(0, parseFloat((recibidoNumerico - montoTotal).toFixed(2)))
    : 0.0;

  // Validación previa a cobrar
  const revisarCobro = () => {
    fijarAlertaError('');
    if (carrito.length === 0) {
      fijarAlertaError('No hay productos en el carrito para realizar una venta.');
      return;
    }

    if (!clienteSeleccionado) {
      fijarAlertaError('Debe seleccionar o registrar un cliente antes de cobrar.');
      return;
    }

    // Factura: el cliente debe tener RUC válido (mismas reglas que el servidor).
    const facturaId = tiposComprobante.find(
      (tipo) => String(tipo.nombre).toLowerCase() === 'factura',
    )?.id_tipo_comprobante;
    if (facturaId !== undefined && comprobanteSeleccionado === String(facturaId)) {
      const rucId = tiposDocumento.find((tipo) => tipo.abreviatura === 'RUC')?.id_tipo_documento;
      const documentoPdf = (clienteSeleccionado.numero_documento || '').trim();
      if (
        rucId === undefined ||
        String(clienteSeleccionado.id_tipo_documento) !== String(rucId) ||
        errorRuc(documentoPdf)
      ) {
        fijarAlertaError(
          'Para emitir Factura el cliente debe contar con un RUC válido de 11 dígitos.',
        );
        return;
      }
    }

    if (esPagoEfectivo && recibidoNumerico < montoTotal) {
      fijarAlertaError(
        `El monto recibido en efectivo (${formatearSoles(recibidoNumerico)}) es menor al total a pagar (${formatearSoles(montoTotal)}).`,
      );
      return;
    }

    const errorPago = esPagoEfectivo
      ? errorValor(montoRecibido, reglaCampo('montoRecibido'), true)
      : '';
    if (errorPago) {
      fijarAlertaError(errorPago);
      return;
    }
    // Abrir modal de confirmación
    fijarMostrarConfirmacionVenta(true);
  };

  // Confirmar y procesar venta en backend con transacción atómica
  const confirmarVenta = async () => {
    if (bloqueoVenta.current) {
      return;
    }
    bloqueoVenta.current = true;
    fijarRegistrandoVenta(true);
    fijarAlertaError('');

    try {
      const segundosAtencion = Math.max(
        0,
        Math.round((new Date() - (inicioAtencion || new Date())) / 1000),
      );

      const carga = {
        id_cliente: clienteSeleccionado.id_cliente,
        id_tipo_comprobante: parseInt(comprobanteSeleccionado, 10),
        id_metodo_pago: parseInt(metodoPagoSeleccionado, 10),
        articulos: carrito.map((i) => ({
          id_producto: i.id_producto,
          cantidad: i.cantidad,
          precio_unitario: i.precio_venta,
        })),
        monto_recibido: esPagoEfectivo ? recibidoNumerico : montoTotal,
        tiempo_atencion_seg: segundosAtencion,
        fecha_hora_inicio: (inicioAtencion || new Date()).toISOString(),
      };

      const huella = JSON.stringify({
        ...carga,
        tiempo_atencion_seg: undefined,
        fecha_hora_inicio: undefined,
      });
      if (idOperacion.current?.sinConfirmar && idOperacion.current.huella !== huella) {
        throw new Error(
          'El cobro anterior tiene confirmación pendiente. Restablezca sus datos y reintente antes de hacer otra venta.',
        );
      }
      if (!idOperacion.current || idOperacion.current.huella !== huella) {
        idOperacion.current = {
          key:
            globalThis.crypto?.randomUUID?.() ||
            `venta_${Date.now()}_${Math.random().toString(36).slice(2)}`,
          huella,
          payload: carga,
        };
      }
      idOperacion.current.sinConfirmar = true;
      fijarConfirmacionPendiente(true);
      const resp = await apiVentas.crear({
        ...idOperacion.current.payload,
        clave_operacion: idOperacion.current.key,
      });
      idOperacion.current = null;
      fijarConfirmacionPendiente(false);

      const ventaCreada = resp.data?.datos;

      // Cerrar modal de confirmación y abrir modal de Ticket Térmico
      fijarMostrarConfirmacionVenta(false);
      fijarVentaCompletada(ventaCreada);

      // Limpiar POS para siguiente venta
      fijarCarrito([]);
      fijarMontoRecibido('');
      fijarInicioAtencion(null);
      // Restablecer al cliente genérico
      fijarTipoDocumentoSeleccionado('1');
      fijarNumeroBuscado(DOCUMENTO_GENERICO);
      const generico = await apiClientes
        .buscar(`?numero=${DOCUMENTO_GENERICO}&id_tipo=1`)
        .catch(() => null);
      fijarClienteSeleccionado(generico?.data?.datos || null);
      fijarEstadoBusquedaCliente('');
    } catch (err) {
      fijarMostrarConfirmacionVenta(false);
      if (
        err.response?.status >= 400 &&
        err.response?.status < 500 &&
        err.response?.data?.codigo !== 'OPERACION_PENDIENTE'
      ) {
        idOperacion.current = null;
        fijarConfirmacionPendiente(false);
      }
      fijarAlertaError(
        err.message || 'Error al procesar la venta. Reintente para confirmar su estado.',
      );
    } finally {
      bloqueoVenta.current = false;
      fijarRegistrandoVenta(false);
    }
  };

  useEffect(() => {
    // Cancela el inicio pendiente si React desmonta la vista (incluido StrictMode).
    let activo = true;
    queueMicrotask(() => {
      if (!activo) {
        return;
      }
      cargarCatalogos();
    });
    return () => {
      activo = false;
    };
  }, []);

  return {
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
  };
}
