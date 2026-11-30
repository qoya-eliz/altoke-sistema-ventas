import { formatearSoles } from '../../../utilidades/comunes/formatos.js';
import { EntradaValidada } from '../../../componentes/CamposValidados.jsx';
export default function BuscadorProductos({
  consultaProducto,
  buscarProducto,
  buscandoProductos,
  sugerencias,
  agregarAlCarrito,
}) {
  return (
    <div className="d-flex justify-content-between align-items-center mb-3">
      <span className="small fw-bold text-dark d-flex align-items-center gap-1">
        <i className="bi bi-boxes text-danger"></i>
        Productos
      </span>
      <div className="position-relative" style={{ width: '65%' }}>
        <div className="input-group input-group-sm">
          <span className="input-group-text bg-white">
            <i className="bi bi-search text-muted"></i>
          </span>
          <EntradaValidada
            name="consultaProducto"
            type="text"
            className="form-control"
            placeholder="Buscar por nombre, código o código de barras..."
            value={consultaProducto}
            onChange={(e) => buscarProducto(e.target.value)}
          />
        </div>

        {buscandoProductos && <small role="status">Buscando productos…</small>}
        {/* Dropdown de Sugerencias Reactivas */}
        {sugerencias.length > 0 && (
          <div
            className="list-group position-absolute w-100 shadow-lg mt-1 border"
            style={{ zIndex: 1050, maxHeight: '220px', overflowY: 'auto' }}
          >
            {sugerencias.map((p) => (
              <button
                key={p.id_producto}
                type="button"
                className="list-group-item list-group-item-action d-flex justify-content-between align-items-center py-2"
                onClick={() => agregarAlCarrito(p, new Date())}
              >
                <div>
                  <div className="fw-bold small">{p.nombre}</div>
                  <small className="text-muted">
                    Cód: {p.cod_producto} | Barras: {p.codigo_barras} | Stock: {p.stock} uni
                  </small>
                </div>
                <span className="badge bg-danger rounded-pill fs-7">
                  {formatearSoles(p.precio_venta)}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
