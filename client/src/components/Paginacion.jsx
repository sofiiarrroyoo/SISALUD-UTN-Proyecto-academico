import React from 'react';

const Paginacion = ({
  pagina,
  totalPaginas,
  onPaginaChange,
  claseContenedor = 'paginacion-container',
  claseBoton = 'btn-paginacion',
  textoAnterior = 'Anterior',
  textoSiguiente = 'Siguiente',
}) => {
  if (totalPaginas <= 1) return null;

  return (
    <div className={claseContenedor}>
      <button
        className={claseBoton}
        onClick={() => onPaginaChange(pagina - 1)}
        disabled={pagina === 1}
      >
        {textoAnterior}
      </button>

      <span className="paginacion-info">
        Página {pagina} de {totalPaginas}
      </span>

      <button
        className={claseBoton}
        onClick={() => onPaginaChange(pagina + 1)}
        disabled={pagina === totalPaginas}
      >
        {textoSiguiente}
      </button>
    </div>
  );
};

export default Paginacion;
