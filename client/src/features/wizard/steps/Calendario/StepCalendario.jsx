// src/features/wizard/steps/StepCalendario.jsx
import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './StepCalendario.css';

const FECHAS_DISPONIBLES_MOCK = [
  '2026-06-10', '2026-06-12', '2026-06-15',
  '2026-06-18', '2026-06-20', '2026-06-25'
];

function StepCalendario({ onAvanzar, onRetroceder }) {
  const [fechaSeleccionada, setFechaSeleccionada] = useState(null);

  const esFechaDisponible = (date) => {
    const str = date.toISOString().split('T')[0];
    return FECHAS_DISPONIBLES_MOCK.includes(str);
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month' && esFechaDisponible(date)) {
      return 'fecha-disponible';
    }
    return null;
  };

  const tileDisabled = ({ date, view }) => {
    if (view === 'month') {
      return !esFechaDisponible(date);
    }
    return false;
  };

  const handleSeleccion = (date) => {
    setFechaSeleccionada(date);
  };

  const handleAvanzar = () => {
    if (!fechaSeleccionada) return;
    onAvanzar({ fecha: fechaSeleccionada });
  };

  return (
    <div className="step-calendario-container">
      <h2 className="step-titulo">Elegí una fecha disponible</h2>
      <p className="step-subtitulo">Los días marcados en verde tienen turnos disponibles</p>

      <div className="step-calendario-wrapper">
        <Calendar
          onChange={handleSeleccion}
          value={fechaSeleccionada}
          tileClassName={tileClassName}
          tileDisabled={tileDisabled}
          minDate={new Date()}
          locale="es-AR"
        />
      </div>

      {fechaSeleccionada && (
        <p className="step-calendario-seleccion">
          📅 Fecha seleccionada: <strong>{fechaSeleccionada.toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
        </p>
      )}

      <div className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder}>← Volver</button>
        <button
          className="btn-primario"
          onClick={handleAvanzar}
          disabled={!fechaSeleccionada}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}

export default StepCalendario;