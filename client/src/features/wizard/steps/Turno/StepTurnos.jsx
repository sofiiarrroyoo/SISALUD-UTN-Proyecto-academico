// src/features/wizard/steps/StepTurnos.jsx
import React, { useState } from 'react';
import './StepTurnos.css';

const TURNOS_MOCK = [
  { id: 1, hora: '09:00', medico: 'Juan Castro', servicio: 'Cardiología', sede: 'Sede Central', costo: 5000 },
  { id: 2, hora: '09:30', medico: 'Juan Castro', servicio: 'Cardiología', sede: 'Sede Central', costo: 5000 },
  { id: 3, hora: '10:00', medico: 'Juan Castro', servicio: 'Cardiología', sede: 'Sede Central', costo: 5000 },
  { id: 4, hora: '10:30', medico: 'Juan Castro', servicio: 'Cardiología', sede: 'Sede Central', costo: 5000 },
];

function StepTurnos({ seleccion, onRetroceder, onReiniciar }) {
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [reservado, setReservado] = useState(false);

  const fechaFormateada = seleccion.fecha?.toLocaleDateString('es-AR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  const handleConfirmar = () => {
    setReservado(true);
    setConfirmando(false);
  };

  if (reservado) {
    return (
      <div className="step-turnos-exito">
        <span className="step-turnos-exito-icono">✅</span>
        <h2>¡Turno reservado!</h2>
        <p>Tu turno con <strong>{turnoSeleccionado.medico}</strong> el <strong>{fechaFormateada}</strong> a las <strong>{turnoSeleccionado.hora}hs</strong> fue confirmado.</p>
        <button className="btn-primario" onClick={onReiniciar}>Reservar otro turno</button>
      </div>
    );
  }

  return (
    <div className="step-turnos-container">
      <h2 className="step-titulo">Turnos disponibles</h2>
      <p className="step-subtitulo">📅 {fechaFormateada}</p>

      <div className="step-turnos-grilla">
        {TURNOS_MOCK.map(turno => (
          <div
            key={turno.id}
            className={`step-turno-card ${turnoSeleccionado?.id === turno.id ? 'seleccionado' : ''}`}
            onClick={() => setTurnoSeleccionado(turno)}
          >
            <p className="step-turno-hora">{turno.hora} hs</p>
            <p><strong>Médico:</strong> {turno.medico}</p>
            <p><strong>Servicio:</strong> {turno.servicio}</p>
            <p><strong>Sede:</strong> {turno.sede}</p>
            <p className="step-turno-costo">Costo: ${turno.costo.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder}>← Volver</button>
        <button
          className="btn-primario"
          onClick={() => setConfirmando(true)}
          disabled={!turnoSeleccionado}
        >
          Reservar →
        </button>
      </div>

      {confirmando && (
        <div className="step-modal-overlay">
          <div className="step-modal">
            <h3>Confirmar reserva</h3>
            <p>¿Confirmás el turno con <strong>{turnoSeleccionado.medico}</strong> el <strong>{fechaFormateada}</strong> a las <strong>{turnoSeleccionado.hora}hs</strong>?</p>
            <div className="step-modal-botones">
              <button className="btn-secundario" onClick={() => setConfirmando(false)}>Cancelar</button>
              <button className="btn-primario" onClick={handleConfirmar}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StepTurnos;