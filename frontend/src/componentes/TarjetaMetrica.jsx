export default function TarjetaMetrica({ etiqueta, valor, subtexto, icono }) {
  return (
    <div className="tarjeta-metrica">
      <div className="d-flex justify-content-between align-items-center">
        <span className="etiqueta-metrica">{etiqueta}</span>
        {icono && (
          <i
            className={`bi ${icono}`}
            style={{ color: '#DCA349', fontSize: '1.2rem' }}
          ></i>
        )}
      </div>
      <div className="valor-metrica">{valor}</div>
      {subtexto && (
        <small className="text-muted" style={{ fontSize: '0.72rem' }}>
          {subtexto}
        </small>
      )}
    </div>
  );
}
