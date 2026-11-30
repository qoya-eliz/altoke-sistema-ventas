const bcrypt = require('bcryptjs');
const repositorioUsuarios = require('../repositorios/usuario.repositorio.js');
const repositorioCatalogos = require('../repositorios/catalogo.repositorio.js');
const v = require('../utilidades/validaciones.js');
const { registrarDesactivacion } = require('../utilidades/auditoria.js');

class ServicioUsuarios {
  async generarNombreUsuario(nombres, apellidos) {
    const limpiar = (s) =>
      s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
    const base =
      (limpiar(nombres).charAt(0) + limpiar(apellidos.trim().split(/\s+/)[0])).slice(0, 40) ||
      'usuario';
    let candidato = base;
    let i = 1;
    while (await repositorioUsuarios.existeUsuario(candidato)) {
      candidato = `${base}${++i}`;
    }
    return candidato;
  }

  validarContrasena(contrasena) {
    v.contrasenaValida(contrasena);
  }

  async validarRol(id) {
    const rol = v.entero(id, 'El rol', 1, 'id_rol');
    const roles = await repositorioCatalogos.obtenerRoles();
    if (
      !roles.some(
        (r) => r.id_rol === rol && ['Administrador', 'Cajero'].includes(r.nombre),
      )
    ) {
      throw v.fallo('Seleccione un rol válido: Administrador o Cajero.', 400, 'id_rol');
    }
    return rol;
  }

  async listarUsuarios(filtros) {
    return repositorioUsuarios.listar(filtros);
  }

  async obtenerUsuario(id) {
    const usuario = await repositorioUsuarios.buscarPorId(v.entero(id, 'El usuario', 1));
    if (!usuario) {
      throw v.fallo('Usuario no encontrado.', 404);
    }
    return usuario;
  }

  async crearUsuario(datos) {
    const nombres = v.nombrePersona(datos.nombres, 'Los nombres', 100, 'nombres');
    const apellidos = v.nombrePersona(datos.apellidos, 'Los apellidos', 100, 'apellidos');
    const id_rol = await this.validarRol(datos.id_rol);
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
    const numero_documento = v.numeroDocumentoValido(tipo.abreviatura, datos.numero_documento);
    if (await repositorioUsuarios.buscarPorDocumento(numero_documento)) {
      throw v.fallo('Ya existe un usuario registrado con este número de documento.', 400, 'numero_documento');
    }
    this.validarContrasena(datos.contrasena);
    const password_hash = await bcrypt.hash(datos.contrasena, 10);
    for (let intento = 0; intento < 20; intento++) {
      const nom_usuario = await this.generarNombreUsuario(nombres, apellidos);
      try {
        const id = await repositorioUsuarios.crear({
          id_rol,
          id_tipo_documento,
          numero_documento,
          nombres,
          apellidos,
          nom_usuario,
          password_hash,
          estado: v.activo(datos.estado),
        });
        return this.obtenerUsuario(id);
      } catch (err) {
        if (
          err.code !== 'ER_DUP_ENTRY' ||
          !(await repositorioUsuarios.existeUsuario(nom_usuario)) ||
          (await repositorioUsuarios.buscarPorDocumento(numero_documento))
        ) {
          throw err;
        }
      }
    }
    throw v.fallo('No se pudo generar un usuario único. Vuelva a intentarlo.', 409);
  }

  async actualizarUsuario(id, datos, usuarioSesion = null) {
    const usuario = await this.obtenerUsuario(id);
    const nombres = v.nombrePersona(datos.nombres, 'Los nombres', 100, 'nombres');
    const apellidos = v.nombrePersona(datos.apellidos, 'Los apellidos', 100, 'apellidos');
    const id_rol = await this.validarRol(
      datos.id_rol === undefined ? usuario.id_rol : datos.id_rol,
    );
    let password_hash = null;
    if (datos.contrasena !== undefined && datos.contrasena !== '') {
      this.validarContrasena(datos.contrasena);
      password_hash = await bcrypt.hash(datos.contrasena, 10);
    }
    // RF14: el Administrador puede modificar el rol; el documento y el usuario conservan su identidad.
    const estado = v.activo(datos.estado, usuario.estado);
    const roles = await repositorioCatalogos.obtenerRoles();
    const rolNuevo = roles.find((rol) => rol.id_rol === id_rol)?.nombre;
    if (usuarioSesion && usuario.id_usuario === usuarioSesion.id_usuario && !estado) {
      throw v.fallo('No puede desactivar su propia cuenta.', 409, 'estado');
    }
    // Eliminación lógica: los usuarios nunca se borran porque sus ventas deben seguir identificándolos.
    const auditar = usuario.estado && !estado
      ? (conexion) => registrarDesactivacion({
        tabla_origen: 'usuarios',
        id_origen: usuario.id_usuario,
        descripcion: `${usuario.nom_usuario} - ${nombres} ${apellidos}`,
        datos_registro: {
          nom_usuario: usuario.nom_usuario,
          nombres,
          apellidos,
          rol: rolNuevo,
          tipo_documento: usuario.tipo_documento,
          numero_documento: usuario.numero_documento,
        },
        usuario: usuarioSesion,
      }, conexion)
      : null;
    await repositorioUsuarios.actualizar(id, {
      nombres,
      apellidos,
      id_rol,
      password_hash,
      estado,
    }, (actual, administradoresActivos) => {
      if (!actual) throw v.fallo('Usuario no encontrado.', 404);
      if (actual.rol === 'Administrador' && actual.estado && administradoresActivos <= 1 &&
          (!estado || rolNuevo !== 'Administrador')) {
        throw v.fallo('No se puede inactivar ni cambiar el rol del último administrador activo. Primero habilite a otro administrador.', 409);
      }
    }, auditar);
    return this.obtenerUsuario(id);
  }

  async obtenerMetricas() {
    return repositorioUsuarios.obtenerMetricas();
  }
}
module.exports = new ServicioUsuarios();
