import { DOCUMENTO_GENERICO } from '../../utilidades/comunes/catalogo-validaciones.js';
import { formatearFecha } from '../../utilidades/comunes/fechas.js';
export default function TablaClientes({ esAdministrador, clientesPagina, abrirEdicion, alSolicitarEliminacion }) {
  return (
    <div className="table-responsive">
      <table
        className="table table-hover align-middle mb-0"
        style={{ fontSize: '0.86rem' }}
      >
        <thead style={{ backgroundColor: '#FAF5EE' }}>
          <tr style={{ color: '#45131a' }}>
            <th>TIPO DE DOCUMENTO</th>
            <th>N° DE DOCUMENTO</th>
            <th>CLIENTE</th>
            <th>ESTADO</th>
            <th>FECHA REGISTRO</th>
            {esAdministrador && <th className="text-center">ACCIONES</th>}
          </tr>
        </thead>
        <tbody>
          {clientesPagina.map((c) => (
            <tr key={c.id_cliente}>
              <td>
                <span className="badge bg-light text-dark border">
                  {c.tipo_documento}
                </span>
              </td>
              <td className="fw-semibold">{c.numero_documento}</td>
              <td className="fw-bold text-dark">{c.nombre_razon_social}</td>
              <td>
                <span className={`pastilla-estado ${c.estado ? 'activo' : 'inactivo'}`}>
                  {c.estado ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </td>
              <td className="text-muted">
                {c.created_at ? formatearFecha(c.created_at) : '—'}
              </td>
              {esAdministrador && (
                <td className="text-center">
                  <button
                    className="btn btn-sm btn-outline-warning py-0 px-2"
                    onClick={() => abrirEdicion(c)}
                    title="Editar datos del cliente"
                  >
                    <i className="bi bi-pencil-square" style={{ color: '#b27a20' }}></i>
                  </button>
                  {/* El cliente genérico es un registro protegido: no se ofrece eliminarlo */}
                  {c.numero_documento !== DOCUMENTO_GENERICO && (
                    <button
                      className="btn btn-sm btn-outline-danger py-0 px-2 ms-1"
                      onClick={() =>
                        alSolicitarEliminacion({ id: c.id_cliente, nombre: `al cliente ${c.nombre_razon_social}` })
                      }
                      title="Eliminar cliente definitivamente"
                      aria-label={`Eliminar cliente ${c.nombre_razon_social}`}
                    >
                      <i className="bi bi-trash3"></i>
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
