const servicioVentas = require('../servicios/venta.servicio.js');
const {generarComprobantePdf} = require('../exportaciones/comprobantePdf');

class ControladorVentas {
  // Procesar venta atómica desde POS

  async crearVenta(req, res, next) {
    try {
      const venta = await servicioVentas.registrarVenta(
        req.usuario.id_usuario,
        {
          ...req.body,
          clave_operacion: req.get('Idempotency-Key') || req.body.clave_operacion,
        },
        req.usuario,
      );
      return res.status(201).json({
        exito: true,
        mensaje: '¡Venta procesada y comprobante generado exitosamente!',
        datos: venta,
      });
    } catch (error) {
      next(error);
    }
  }

  // Ver detalle de una venta por ID

  async obtener(req, res, next) {
    try {
      const venta = await servicioVentas.obtenerVenta(req.params.id);
      return res.status(200).json({ exito: true, datos: venta });
    } catch (error) {
      next(error);
    }
  }

  // Historial de ventas con filtros

  async listar(req, res, next) {
    try {
      const { desde, hasta, id_tipo_comprobante, id_metodo_pago, busqueda } = req.query;
      const ventas = await servicioVentas.listarVentas(
        { desde, hasta, id_tipo_comprobante, id_metodo_pago, busqueda },
      );

      return res.status(200).json({ exito: true, datos: ventas });
    } catch (error) {
      next(error);
    }
  }

  // Generar ticket térmico PDF de 80mm

  async descargarComprobantePdf(req, res, next) {
    try {
      const venta = await servicioVentas.obtenerVenta(req.params.id);
      const bufer = await generarComprobantePdf(venta);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `inline; filename=ticket_${venta.serie_comprobante}_${venta.numero_comprobante}.pdf`,
      );
      return res.send(bufer);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorVentas();
