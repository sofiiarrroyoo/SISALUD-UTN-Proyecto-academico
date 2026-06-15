// src/features/wizard/steps/StepTipo.jsx
import React from 'react';
import './StepTipo.css';

function StepTipo({ onAvanzar }) {
  return (
    <div className="step-tipo-container">
      <h2 className="step-titulo">¿Cómo querés buscar tu turno?</h2>
      <p className="step-subtitulo">Elegí una opción para comenzar</p>

      <div className="step-tipo-opciones">
        <button
          className="step-tipo-card"
          onClick={() => onAvanzar({ tipo: 'medico' })}
        >
          <span className="step-tipo-icono">👨‍⚕️</span>
          <h3>Por médico</h3>
          <p>Buscá un profesional por nombre</p>
        </button>

        <button
          className="step-tipo-card"
          onClick={() => onAvanzar({ tipo: 'servicio' })}
        >
          <span className="step-tipo-icono">🩺</span>
          <h3>Por servicio</h3>
          <p>Elegí una especialidad o práctica</p>
        </button>
      </div>
    </div>
  );
}

export default StepTipo;