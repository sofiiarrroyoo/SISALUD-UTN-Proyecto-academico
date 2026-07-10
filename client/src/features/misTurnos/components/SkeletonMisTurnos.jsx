import React from 'react';

const SkeletonMisTurnos = () => {
  return (
    <div className="mis-turnos-container">
      <h2 className="tablero-titulo">📅 Mis Turnos</h2>
      <section className="mis-turnos-seccion" style={{ opacity: 0.8 }}>
        <h3 className="mis-turnos-seccion-titulo">Próximos turnos</h3>
        <div className="turnos-grid">
          {[1, 2, 3].map(i => (
            <div key={i} className="turno-card" style={{ border: '1px solid #e1e8ed', boxShadow: 'none' }}>
              <div className="skeleton-text medium" style={{ height: '24px', marginBottom: '1.25rem' }}></div>
              <div className="skeleton-text long"></div>
              <div className="skeleton-text long"></div>
              <div className="skeleton-text short"></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default SkeletonMisTurnos;
