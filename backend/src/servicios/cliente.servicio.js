const repositorioClientes = require('../repositorios/cliente.repositorio.js');
const repositorioCatalogos = require('../repositorios/catalogo.repositorio.js');
const v = require('../utilidades/validaciones.js');
const { registrarDesactivacion } = require('../utilidades/auditoria.js');
const repositorioRegistrosEliminados = require('../repositorios/registroEliminado.repositorio.js');
const { CLIENTE_GENERICO, DOCUMENTO_GENERICO } = require('../utilidades/comunes/catalogo-validaciones.js');

class ServicioClientes {
  validarFormatoDocumento(tipo, numero) {
    return v.numeroDocumentoValido((tipo || '').toUpperCase(), numero);
  }

  async listarClientes(filtros, esCajero = false) {
    const busqueda = v.busquedaValida(filtros?.busqueda);
    return repositorioClientes.listar({ ...filtros, busqueda, soloActivos: esCajero });
  }

  async obtenerCliente(id, esCajero = false) {
    const c = await repositorioClientes.buscarPorId(v.entero(id, 'El cliente', 1));
    if (!c) {
      throw v.fallo('Cliente no encontrado.', 404);
    }
    if (esCajero && !c.estado) {
      throw v.fallo('El cliente se encuentra inactivo.', 403);
    }
    return c;
  }

  async buscarPorDocumento(numero, id_tipo = null, esCajero = false) {
    let numeroLimpio = v.texto(numero, 'El número de documento', 20, 'numero_documento');
    let idTipo = null;
    if (id_tipo) {
      idTipo = v.entero(id_tipo, 'El tipo de documento', 1);
      const tipo = (await repositorioCatalogos.obtenerTiposDocumento()).find((entrada) => entrada.id_tipo_documento === idTipo);
      if (!tipo) throw v.fallo('Tipo de documento inválido.');
      numeroLimpio = v.numeroDocumentoValido(tipo.abreviatura, numeroLimpio);
    }
    const c = await repositorioClientes.buscarPorDocumento(numeroLimpio, idTipo);
    return !c || (esCajero && !c.estado) ? null : c;
  }

  async crearCliente(datos, esCajero = false) {
    const id_tipo_documento = v.entero(
      datos.id_tipo_documento,
      'El tipo de documento',
      1,
      'id_tipo_documento',
    );
    const tipo = (await repositorioCatalogos.obtenerTiposDocumento()).find(
      (t) => t.id_tipo_documento === id_tipo_documento,
    );
    if (!tipo) {
      throw v.fallo('Tipo de documento inválido.', 400, 'id_tipo_documento');
    }
    const nombre_razon_social = v.nombreCliente(datos.nombre_razon_social, tipo.abreviatura);
    const numero_documento = this.validarFormatoDocumento(
      tipo.abreviatura,
      datos.numero_documento,
    );
    if (numero_documento === DOCUMENTO_GENERICO) {
      throw v.fallo(`El documento ${DOCUMENTO_GENERICO} está reservado para ${CLIENTE_GENERICO}.`, 400, 'numero_documento');
    }
    if (await repositorioClientes.buscarPorDocumento(numero_documento)) {
      throw v.fallo('Ya existe un cliente registrado con este número de documento.', 400, 'numero_documento');
    }
    return repositorioClientes.buscarPorId(
      await repositorioClientes.crear({
        id_tipo_documento,
        numero_documento,
        nombre_razon_social,
        estado: esCajero ? true : v.activo(datos.estado),
      }),
    );
  }

  async actualizarCliente(id, datos, usuario = null) {
    const c = await this.obtenerCliente(id);
    if (c.numero_documento === DOCUMENTO_GENERICO) {
      throw v.fallo(`${CLIENTE_GENERICO} es un registro protegido: no se puede modificar ni inactivar porque se utiliza en el punto de venta.`, 409);
    }
    const nombre_razon_social = v.nombreCliente(datos.nombre_razon_social, c.tipo_documento);
    const estado = v.activo(datos.estado, c.estado);
    await repositorioRegistrosEliminados.enTransaccion(async (conexion) => {
      await repositorioClientes.actualizar(id, { nombre_razon_social, estado }, conexion);
      // Eliminación lógica: solo se audita el paso de activo a inactivo.
      if (c.estado && !estado) {
        await registrarDesactivacion({
          tabla_origen: 'clientes',
          id_origen: c.id_cliente,
          descripcion: `${c.numero_documento} - ${nombre_razon_social}`,
          datos_registro: {
            tipo_documento: c.tipo_documento,
            numero_documento: c.numero_documento,
            nombre_razon_social,
          },
          usuario,
        }, conexion);
      }
    });
    return repositorioClientes.buscarPorId(id);
  }

  // Eliminación física: solo procede si el cliente no tiene ventas registradas.
  // Si tiene ventas, la única opción es desactivarlo (eliminación lógica).
  async eliminarCliente(id, usuario) {
    const cliente = await this.obtenerCliente(id);
    if (cliente.numero_documento === DOCUMENTO_GENERICO) {
      throw v.fallo(`${CLIENTE_GENERICO} es un registro protegido: no se puede eliminar porque se utiliza en el punto de venta.`, 409);
    }

    const cantidadVentas = await repositorioClientes.contarVentas(cliente.id_cliente);
    if (cantidadVentas > 0) {
      throw v.fallo(
        `El cliente '${cliente.nombre_razon_social}' tiene ${cantidadVentas} venta(s) registrada(s), por lo que no puede eliminarse definitivamente. Puede desactivarlo desde la opción Editar.`,
        409,
      );
    }

    const eliminado = await repositorioClientes.eliminarFisicamente(cliente.id_cliente, usuario?.id_usuario);
    if (!eliminado) {
      throw v.fallo('Cliente no encontrado.', 404);
    }
    return cliente;
  }

  async obtenerMetricas() {
    return repositorioClientes.obtenerMetricas();
  }
}
module.exports = new ServicioClientes();
