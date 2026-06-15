// src/features/wizard/steps/StepBusqueda.jsx
import React, { useState } from 'react';
import './StepBusqueda.css';

const SERVICIOS_MOCK = [
  'Cardiología', 'Neurología', 'Pediatría', 'Odontología',
  'Traumatología', 'Oftalmología', 'Dermatología', 'Clínica Médica'
];

function StepBusqueda({ tipo, onAvanzar, onRetroceder }) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);

  const esPorMedico = tipo === 'medico';

  const medicosMock = [
    { id: 1, nombre: 'Juan Castro', especialidad: 'Cardiología' },
    { id: 2, nombre: 'Josefa Castro', especialidad: 'Odontología' },
    { id: 3, nombre: 'Bruno Dipietro', especialidad: 'Neurología' },
  ];

  const medicosFiltrados = medicosMock.filter(m =>
    m.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  const handleAvanzar = () => {
    if (!seleccionado) return;
    if (esPorMedico) {
      onAvanzar({ medico: seleccionado });
    } else {
      onAvanzar({ servicio: seleccionado });
    }
  };

  return (
    <div className="step-busqueda-container">
      <h2 className="step-titulo">
        {esPorMedico ? '¿Qué médico buscás?' : '¿Qué servicio necesitás?'}
      </h2>
      <p className="step-subtitulo">
        {esPorMedico ? 'Ingresá el nombre del profesional' : 'Seleccioná una especialidad o práctica'}
      </p>

      {esPorMedico ? (
        <div className="step-busqueda-medico">
          <input
            type="text"
            placeholder="Buscar médico..."
            value={busqueda}
            onChange={e => { setBusqueda(e.target.value); setSeleccionado(null); }}
            className="step-busqueda-input"
          />
          <div className="step-busqueda-resultados">
            {medicosFiltrados.map(medico => (
              <div
                key={medico.id}
                className={`step-busqueda-item ${seleccionado?.id === medico.id ? 'seleccionado' : ''}`}
                onClick={() => setSeleccionado(medico)}
              >
                <span className="step-busqueda-item-icono">👨‍⚕️</span>
                <div>
                  <p className="step-busqueda-item-nombre">{medico.nombre}</p>
                  <p className="step-busqueda-item-sub">{medico.especialidad}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="step-busqueda-servicios">
          {SERVICIOS_MOCK.map(servicio => (
            <button
              key={servicio}
              className={`step-servicio-chip ${seleccionado === servicio ? 'seleccionado' : ''}`}
              onClick={() => setSeleccionado(servicio)}
            >
              {servicio}
            </button>
          ))}
        </div>
      )}

      <div className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder}>← Volver</button>
        <button
          className="btn-primario"
          onClick={handleAvanzar}
          disabled={!seleccionado}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}

export default StepBusqueda;