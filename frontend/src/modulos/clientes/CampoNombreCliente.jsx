import { EntradaValidada } from '../../componentes/CamposValidados.jsx';
import { reglaDocumento } from '../../utilidades/comunes/catalogo-validaciones.js';

// Nombre del cliente: etiqueta, ejemplo y reglas dependen del tipo de documento (DNI, CE o RUC).
export default function CampoNombreCliente({ nombreTipo, value: valor, onChange, disabled }) {
  const regla = reglaDocumento(nombreTipo);
  return (
    <div className="mb-3">
      <label className="form-label small fw-bold">
        {regla ? regla.etiquetaNombre : 'Nombre del cliente'} *
      </label>
      <EntradaValidada
        name="nombre_razon_social"
        tipoDocumentoElegido={nombreTipo}
        type="text"
        className="form-control form-control-sm"
        placeholder={regla?.marcadorNombre}
        value={valor}
        onChange={onChange}
        disabled={disabled}
        required
      />
    </div>
  );
}
