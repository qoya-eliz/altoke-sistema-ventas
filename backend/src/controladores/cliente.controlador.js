const servicioClientes = require('../servicios/cliente.servicio.js');

class ControladorClientes {
  async listar(req, res, next) {
    try {
      const esCajero = req.usuario.rol === 'Cajero';
      const { busqueda, id_tipo_documento, estado } = req.query;
      const clientes = await servicioClientes.listarClientes(
        { busqueda, id_tipo_documento, estado },
        esCajero,
      );
      return res.status(200).json({ exito: true, datos: clientes });
    } catch (error) {
      next(error);
    }
  }

  async obtener(req, res, next) {
    try {
      const esCajero = req.usuario.rol === 'Cajero';
      const cliente = await servicioClientes.obtenerCliente(req.params.id, esCajero);
      return res.status(200).json({ exito: true, datos: cliente });
    } catch (error) {
      next(error);
    }
  }

  async buscarPorDocumento(req, res, next) {
    try {
      const esCajero = req.usuario.rol === 'Cajero';
      const { numero, id_tipo } = req.query;
      const cliente = await servicioClientes.buscarPorDocumento(numero, id_tipo, esCajero);
      if (!cliente) {
        return res.status(200).json({
          exito: true,
          encontrado: false,
          mensaje: 'Cliente no registrado',
          datos: null,
        });
      }
      return res.status(200).json({
        exito: true,
        encontrado: true,
        datos: cliente,
      });
    } catch (error) {
      next(error);
    }
  }

  async crear(req, res, next) {
    try {
      const clienteNuevo = await servicioClientes.crearCliente(
        req.body,
        req.usuario.rol === 'Cajero',
      );
      return res.status(201).json({
        exito: true,
        mensaje: 'Cliente registrado exitosamente.',
        datos: clienteNuevo,
      });
    } catch (error) {
      next(error);
    }
  }

  async actualizar(req, res, next) {
    try {
      const actualizado = await servicioClientes.actualizarCliente(req.params.id, req.body, req.usuario);
      return res.status(200).json({
        exito: true,
        mensaje: 'Datos del cliente actualizados exitosamente.',
        datos: actualizado,
      });
    } catch (error) {
      next(error);
    }
  }

  async eliminar(req, res, next) {
    try {
      const cliente = await servicioClientes.eliminarCliente(req.params.id, req.usuario);
      return res.status(200).json({
        exito: true,
        mensaje: `El cliente '${cliente.nombre_razon_social}' fue eliminado definitivamente.`,
      });
    } catch (error) {
      next(error);
    }
  }

  async obtenerMetricas(req, res, next) {
    try {
      const metricas = await servicioClientes.obtenerMetricas();
      return res.status(200).json({ exito: true, datos: metricas });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorClientes();
