const servicioReportes = require('../servicios/reporte.servicio.js');
const { generarReportePdf } = require('../exportaciones/reportePdf.js');
const { hoyEnLima } = require('../utilidades/comunes/catalogo-validaciones.js');

class ControladorReportes {
  async listarTipos(req, res, next) {
    try {
      return res.status(200).json({ exito: true, datos: servicioReportes.tiposDisponibles() });
    } catch (error) {
      next(error);
    }
  }

  // Vista previa en pantalla
  async generar(req, res, next) {
    try {
      const reporte = await servicioReportes.generar(req.params.tipo, req.query);
      return res.status(200).json({ exito: true, datos: reporte });
    } catch (error) {
      next(error);
    }
  }

  // Mismo reporte en PDF
  async exportarPdf(req, res, next) {
    try {
      const reporte = await servicioReportes.generarExportable(req.params.tipo, req.query);
      const archivo = await generarReportePdf(reporte, req.usuario);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="reporte_${reporte.tipo}_${hoyEnLima()}.pdf"`);
      return res.send(archivo);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ControladorReportes();
