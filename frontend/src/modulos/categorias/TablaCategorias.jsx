export default function TablaCategorias({ categoriasPagina, abrirEdicion, alSolicitarEliminacion }) {
  return (
    <div className="table-responsive">
      <table
        className="table table-hover align-middle mb-0"
        style={{ fontSize: '0.86rem' }}
      >
        <thead style={{ backgroundColor: '#FAF5EE' }}>
          <tr style={{ color: '#45131a' }}>
            <th>NOMBRE DE LA CATEGORÍA</th>
            <th>DESCRIPCIÓN</th>
            <th className="text-center">PRODUCTOS ASOCIADOS</th>
            <th>ESTADO</th>
            <th className="text-center">ACCIONES</th>
          </tr>
        </thead>
        <tbody>
          {categoriasPagina.map((c) => (
            <tr key={c.id_categoria}>
              <td className="fw-bold text-dark">{c.nombre}</td>
              <td className="text-muted small" style={{ maxWidth: '350px' }}>
                {c.descripcion || 'Sin descripción'}
              </td>
              <td className="text-center">
                <span className="badge bg-secondary">
                  {c.productos_asociados || 0} productos
                </span>
              </td>
              <td>
                <span className={`pastilla-estado ${c.estado ? 'activo' : 'inactivo'}`}>
                  {c.estado ? 'ACTIVO' : 'INACTIVO'}
                </span>
              </td>
              <td className="text-center">
                <button
                  className="btn btn-sm btn-outline-warning py-0 px-2"
                  onClick={() => abrirEdicion(c)}
                  title="Editar categoría"
                >
                  <i className="bi bi-pencil-square" style={{ color: '#b27a20' }}></i>
                </button>
                <button
                  className="btn btn-sm btn-outline-danger py-0 px-2 ms-1"
                  onClick={() => alSolicitarEliminacion({ id: c.id_categoria, nombre: `la categoría ${c.nombre}`, productos: c.productos_asociados || 0 })}
                  title="Eliminar categoría definitivamente"
                  aria-label={`Eliminar categoría ${c.nombre}`}
                >
                  <i className="bi bi-trash3"></i>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
