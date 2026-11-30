export default function Paginacion({ paginaActual, totalPaginas, alCambiarPagina }) {
  if (totalPaginas <= 1) return null;
  const paginas = [...new Set([1, totalPaginas, ...Array.from({ length: 5 }, (_, i) => paginaActual + i - 2)])]
    .filter((pagina) => pagina >= 1 && pagina <= totalPaginas)
    .sort((a, b) => a - b);

  return (
    <nav aria-label="Páginas de ventas" className="d-flex flex-wrap justify-content-end align-items-center gap-2 mt-3 pt-2 border-top">
      <span className="small text-muted me-2">Página {paginaActual} de {totalPaginas}</span>
      <button type="button" className="btn btn-sm btn-light border" disabled={paginaActual === 1} onClick={() => alCambiarPagina(paginaActual - 1)}>Anterior</button>
      {paginas.map((pagina, posicion) => (
        <span key={pagina} className="d-inline-flex align-items-center gap-2">
          {posicion > 0 && pagina - paginas[posicion - 1] > 1 && <span aria-hidden="true">…</span>}
          <button type="button" aria-label={`Ir a página ${pagina}`} aria-current={pagina === paginaActual ? 'page' : undefined} className={`btn btn-sm ${pagina === paginaActual ? 'boton-dorado' : 'btn-light border'}`} onClick={() => alCambiarPagina(pagina)}>{pagina}</button>
        </span>
      ))}
      <button type="button" className="btn btn-sm btn-light border" disabled={paginaActual === totalPaginas} onClick={() => alCambiarPagina(paginaActual + 1)}>Siguiente</button>
    </nav>
  );
}
