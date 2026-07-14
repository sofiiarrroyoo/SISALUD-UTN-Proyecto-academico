import React from 'react';

const TurnosPasados = ({ turnos }) => {
  return (
    <section className="mis-turnos-seccion">
      <h3 className="mis-turnos-seccion-titulo">Turnos pasados (últimos 3 meses)</h3>
      {turnos.length === 0 ? (
        <div className="mensaje-vacio">No hay turnos en los últimos 3 meses.</div>
      ) : (
        <ul className="turnos-resumen-lista">
          {turnos.map((turno) => (
            <li key={turno.id} className="turno-resumen-item">
              <span className="turno-resumen-fecha">{turno.fecha} - {turno.hora} hs</span>
              <span className="turno-resumen-detalle">
                {turno.medico ? `${turno.medico.nombre} ${turno.medico.apellido}` : 'Sin médico'} · {turno.especialidad || 'Servicio'}
              </span>
              <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                {turno.estado}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default TurnosPasados;
