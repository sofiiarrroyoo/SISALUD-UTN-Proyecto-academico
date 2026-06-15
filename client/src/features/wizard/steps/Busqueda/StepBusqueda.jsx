// src/features/wizard/steps/StepBusqueda.jsx
import React, { useState, useEffect } from 'react';
import './StepBusqueda.css';

const SERVICIOS_MOCK = [
  'Cardiología', 'Neurología', 'Pediatría', 'Odontología',
  'Traumatología', 'Oftalmología', 'Dermatología', 'Clínica Médica'
];

function StepBusqueda({ tipo, onAvanzar, onRetroceder }) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);

  const [medicosReal, setMedicosReal] = useState([]);
  const [cargando, setCargando] = useState(false);

  const esPorMedico = tipo === 'medico';

  useEffect(() => {
    if (!esPorMedico) return;

    const buscarMedicosEnBackend = async () => {
      try {
        setCargando(true);
        // Le mandamos el término de búsqueda por la URL (?nombre=...)
        const response = await fetch(`http://localhost:3000/medicos?nombre=${busqueda}`);
        if (!response.ok) throw new Error('Error al buscar médicos');
        const data = await response.json();
        setMedicosReal(data); // Guardamos los médicos reales de tu BDD
      } catch (err) {
        console.error("Error en la integración:", err);
      } finally {
        setCargando(false);
      }
    };

    const timeoutId = setTimeout(() => {
      buscarMedicosEnBackend();
    }, 300);
    return () => clearTimeout(timeoutId);
 }, [busqueda, esPorMedico]);
    /*
  const medicosMock = [
    { id: 1, nombre: 'Juan Castro', especialidad: 'Cardiología' },
    { id: 2, nombre: 'Josefa Castro', especialidad: 'Odontología' },
    { id: 3, nombre: 'Bruno Dipietro', especialidad: 'Neurología' },
  ];

  const medicosFiltrados = medicosMock.filter(m =>
    m.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );*/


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
            {/*{medicosFiltrados.map(medico => (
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
            ))}*/}
            {medicosReal.map(medico => (
              <div
                key={medico.id}
                className={`step-busqueda-item ${seleccionado?.id === medico.id ? 'seleccionado' : ''}`}
                onClick={() => setSeleccionado(medico)}
              >
                <span className="step-busqueda-item-icono">👨‍⚕️</span>
                <div>
                  <p className="step-busqueda-item-nombre">{medico.nombre} {medico.apellido || ''}</p>
                  <p className="step-busqueda-item-sub">{medico.especialidad || 'Profesional'}</p>
                </div>
              </div>
            ))}
            
            {!cargando && medicosReal.length === 0 && busqueda && (
              <p style={{ color: '#666', padding: '1rem' }}>No se encontraron profesionales con ese nombre.</p>
            )}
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