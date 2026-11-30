import { reglaDocumento } from '../../../utilidades/comunes/catalogo-validaciones.js';
import { abreviaturaDocumento } from '../../../utilidades/validacionCampos.js';
import { EntradaValidada, SelectorValidado } from '../../../componentes/CamposValidados.jsx';
export default function SelectorCliente({
  fijarErrorModalCliente,
  fijarMostrarModalCliente,
  tipoDocumentoSeleccionado,
  fijarTipoDocumentoSeleccionado,
  fijarClienteSeleccionado,
  fijarEstadoBusquedaCliente,
  tiposDocumento,
  numeroBuscado,
  fijarNumeroBuscado,
  buscarCliente,
  clienteSeleccionado,
  estadoBusquedaCliente,
}) {
  return (
    <div className="tarjeta-filtros mb-3 py-3 px-3">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <span className="small fw-bold text-dark d-flex align-items-center gap-1">
          <i className="bi bi-person text-danger"></i>
          Cliente
        </span>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm py-0 px-2 d-flex align-items-center gap-1"
          style={{ fontSize: '0.78rem' }}
          onClick={() => {
            fijarErrorModalCliente('');
            fijarMostrarModalCliente(true);
          }}
        >
          <i className="bi bi-person-plus"></i>
          <span>Nuevo Cliente</span>
        </button>
      </div>

      <div className="row g-2 align-items-center">
        <div className="col-md-3">
          <SelectorValidado
            name="tipoDocumentoSeleccionado"
            className="form-select form-select-sm"
            value={tipoDocumentoSeleccionado}
            onChange={(e) => {
              fijarTipoDocumentoSeleccionado(e.target.value);
              fijarClienteSeleccionado(null);
              fijarEstadoBusquedaCliente('Verifique el documento antes de cobrar');
            }}
          >
            {tiposDocumento.map((t) => (
              <option key={t.id_tipo_documento} value={t.id_tipo_documento}>
                {t.abreviatura}
              </option>
            ))}
          </SelectorValidado>
        </div>

        <div className="col-md-4">
          <div className="input-group input-group-sm">
            <EntradaValidada
              name="numeroBuscado"
              tipoDocumentoElegido={abreviaturaDocumento(tiposDocumento, tipoDocumentoSeleccionado)}
              type="text"
              className="form-control"
              placeholder={`Nro de documento (ej. ${reglaDocumento(abreviaturaDocumento(tiposDocumento, tipoDocumentoSeleccionado))?.ejemploDocumento ?? ''})`}
              value={numeroBuscado}
              onChange={(e) => {
                fijarNumeroBuscado(e.target.value);
                fijarClienteSeleccionado(null);
                fijarEstadoBusquedaCliente('Verifique el documento antes de cobrar');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  buscarCliente();
                }
              }}
            />
            <button
              className="btn boton-dorado btn-sm"
              type="button"
              onClick={buscarCliente}
              title="Buscar cliente"
            >
              <i className="bi bi-search"></i>
            </button>
          </div>
        </div>

        <div className="col-md-5">
          <EntradaValidada
            type="text"
            className="form-control form-control-sm bg-light fw-bold"
            readOnly
            value={
              clienteSeleccionado
                ? clienteSeleccionado.nombre_razon_social
                : estadoBusquedaCliente || 'Cliente no registrado'
            }
            style={{ color: clienteSeleccionado ? '#2A2523' : '#D9383A' }}
          />
        </div>
      </div>
      {estadoBusquedaCliente && (
        <small
          className={`d-block mt-1 ${clienteSeleccionado ? 'text-success' : 'text-danger'}`}
          style={{ fontSize: '0.72rem' }}
        >
          {estadoBusquedaCliente}
        </small>
      )}
    </div>
  );
}
