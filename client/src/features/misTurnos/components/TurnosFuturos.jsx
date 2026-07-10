import React from 'react';

const esCancelable = (estado) => estado === 'RESERVADO' || estado === 'CONFIRMADO';

const TurnosFuturos = ({ turnos, onAbrirModal }) => {
  return (
    <section className="mis-turnos-seccion">
      <h3 className="mis-turnos-seccion-titulo">Próximos turnos</h3>
      {turnos.length === 0 ? (
        <div className="mensaje-vacio">No tenés próximos turnos.</div>
      ) : (
        <div className="turnos-grid">
          {turnos.map((turno) => (
            <div key={turno.id} className="turno-card">
              <div className="turno-header">
                <h3 className="turno-fecha-hora">{turno.fecha} - {turno.hora} hs</h3>
                <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                  {turno.estado || 'RESERVADO'}
                </span>
              </div>
              <div className="turno-body">
                <p><strong>Médico:</strong> {turno.medico ? `${turno.medico.nombre} ${turno.medico.apellido}` : 'No asignado'}</p>
                <p><strong>Servicio:</strong> {turno.especialidad || 'No especificado'}</p>
                <p><strong>Sede:</strong> {turno.sede}</p>
              </div>
              {turno.costoFinal !== undefined && (
                <div className="turno-costo">Costo Final: ${turno.costoFinal}</div>
              )}
              {esCancelable(turno.estado) && (
                <button className="btn-cancelar" onClick={() => onAbrirModal(turno)}>
                  Cancelar turno
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default TurnosFuturos;
