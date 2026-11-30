const repositorioCategorias = require('../repositorios/categoria.repositorio.js');
const { texto, descripcionOpcional, activo, entero, fallo } = require('../utilidades/validaciones.js');
const { registrarDesactivacion } = require('../utilidades/auditoria.js');
const repositorioRegistrosEliminados = require('../repositorios/registroEliminado.repositorio.js');

class ServicioCategorias {
  async listarCategorias(filtros, esCajero = false) {
    return await repositorioCategorias.listar({
      ...filtros,
      soloActivos: esCajero,
    });
  }

  async obtenerCategoria(id, esCajero = false) {
    const categoria = await repositorioCategorias.buscarPorId(entero(id, 'La categoría', 1));
    if (!categoria) {
      const error = new Error('Categoría no encontrada.');
      error.estadoHttp = 404;
      throw error;
    }
    if (esCajero && !categoria.estado) {
      throw fallo('Acceso no permitido: la categoría se encuentra inactiva.', 403);
    }
    return categoria;
  }

  async crearCategoria(datos) {
    const { estado } = datos;
    const nombre = texto(datos.nombre, 'El nombre de la categoría', 100, 'nombre');
    const descripcion = descripcionOpcional(datos.descripcion);

    const existente = await repositorioCategorias.buscarPorNombre(nombre);
    if (existente) {
      throw fallo('Ya existe una categoría con este nombre.', 400, 'nombre');
    }

    const idNuevo = await repositorioCategorias.crear({
      nombre,
      descripcion: descripcion || null,
      estado: activo(estado),
    });

    return await repositorioCategorias.buscarPorId(idNuevo);
  }

  async actualizarCategoria(id, datos, usuario = null) {
    const categoria = await repositorioCategorias.buscarPorId(id);
    if (!categoria) {
      const error = new Error('Categoría no encontrada.');
      error.estadoHttp = 404;
      throw error;
    }

    const { estado } = datos;
    const nombre = texto(datos.nombre, 'El nombre de la categoría', 100, 'nombre');
    const descripcion = datos.descripcion === undefined ? undefined : descripcionOpcional(datos.descripcion);

    const existente = await repositorioCategorias.buscarPorNombre(nombre, id);
    if (existente) {
      throw fallo('Ya existe otra categoría con este nombre.', 400, 'nombre');
    }

    // Regla de Negocio: No se puede inactivar si tiene más de 0 productos asociados
    const estadoDestino = activo(estado, categoria.estado);
    if (!estadoDestino) {
      const cantidadAsociados =
        await repositorioCategorias.contarProductosActivos(id);
      if (cantidadAsociados > 0) {
        const error = new Error(
          `No se puede cambiar el estado a inactivo porque la categoría '${categoria.nombre}' tiene ${cantidadAsociados} producto(s) asociado(s). Reasigne o desactive los productos antes de inactivarla.`,
        );
        error.estadoHttp = 400;
        throw error;
      }
    }

    await repositorioRegistrosEliminados.enTransaccion(async (conexion) => {
      await repositorioCategorias.actualizar(id, {
        nombre,
        descripcion: descripcion !== undefined ? descripcion || null : categoria.descripcion,
        estado: estadoDestino,
      }, conexion);
      // Eliminación lógica: solo se audita el paso de activo a inactivo.
      if (categoria.estado && !estadoDestino) {
        await registrarDesactivacion({
          tabla_origen: 'categorias',
          id_origen: categoria.id_categoria,
          descripcion: nombre,
          datos_registro: { nombre, descripcion: categoria.descripcion },
          usuario,
        }, conexion);
      }
    });

    return await repositorioCategorias.buscarPorId(id);
  }

  // Eliminación física: borra la categoría y sus productos si ninguno tiene ventas.
  async eliminarCategoria(id, usuario) {
    const categoria = await this.obtenerCategoria(id);
    let resultado;
    try {
      resultado = await repositorioCategorias.eliminarFisicamente(
        categoria.id_categoria,
        usuario?.id_usuario,
      );
    } catch (error) {
      // 1451: una venta referencia a alguno de los productos.
      if (error.errno === 1451) {
        throw fallo('La categoría tiene productos con ventas registradas; desactívela', 409);
      }
      throw error;
    }
    if (!resultado.eliminada) {
      throw fallo('Categoría no encontrada.', 404);
    }
    return { ...categoria, productosEliminados: resultado.productos };
  }

  async obtenerMetricas() {
    return await repositorioCategorias.obtenerMetricas();
  }
}

module.exports = new ServicioCategorias();
