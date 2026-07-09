import React from 'react';

export const ListSkeleton = () => (
  <div style={{ opacity: 0.8, width: '100%' }}>
    {[1, 2, 3].map(i => (
      <div key={i} className="step-busqueda-item" style={{ border: '1px solid #e1e8ed', cursor: 'default', pointerEvents: 'none' }}>
        <span className="step-busqueda-item-icono" style={{ background: '#e2e8f0', borderRadius: '50%', width: '32px', height: '32px', display: 'inline-block' }}></span>
        <article style={{ width: '80%' }}>
          <div className="skeleton-text medium" style={{ height: '14px', marginBottom: '8px' }}></div>
          <div className="skeleton-text short" style={{ height: '10px' }}></div>
        </article>
      </div>
    ))}
  </div>
);

export const ChipsSkeleton = () => (
  <div className="step-chips-container" style={{ opacity: 0.8, display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
    {[1, 2, 3, 4].map(i => (
      <div key={i} className="skeleton-btn" style={{ width: '120px', height: '38px', borderRadius: '20px' }}></div>
    ))}
  </div>
);

export const ItemMedico = ({ medico, isSeleccionado, onClick, subtexto }) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <li
      className={`step-busqueda-item ${isSeleccionado ? 'seleccionado' : ''}`}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex="0"
      role="option"
      aria-selected={isSeleccionado}
    >
      <span className="step-busqueda-item-icono" role="img" aria-label="Icono de médico">👨‍⚕️</span>
      <article>
        <p className="step-busqueda-item-nombre">
          {medico.nombre} {medico.apellido || ''}
        </p>
        <p className="step-busqueda-item-sub">{subtexto}</p>
      </article>
    </li>
  );
};

export const ChipOpcion = ({ label, isSeleccionado, onClick }) => (
  <button className={`step-servicio-chip ${isSeleccionado ? 'seleccionado' : ''}`} onClick={onClick}>
    {label}
  </button>
);