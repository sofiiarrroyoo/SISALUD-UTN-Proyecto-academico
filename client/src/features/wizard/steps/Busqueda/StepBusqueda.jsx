// src/features/wizard/steps/Busqueda/StepBusqueda.jsx
import React, { useState, useEffect } from 'react';
import './StepBusqueda.css';

const SERVICIOS_MOCK = [
  'Cardiología', 'Neurología', 'Pediatría', 'Odontología',
  'Traumatología', 'Oftalmología', 'Dermatología', 'Clínica Médica'
];

function StepBusqueda({ tipo, onAvanzar, onRetroceder }) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  
  const [servicioDelMedico, setServicioDelMedico] = useState(null);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(null);

  const [medicosReal, setMedicosReal] = useState([]);
  const [cargando, setCargando] = useState(false);

  const esPorMedico = tipo === 'medico';

  useEffect(() => {
    if (!esPorMedico) return;

    const buscarMedicosEnBackend = async () => {
      try {
        setCargando(true);
        const response = await fetch(`http://localhost:3000/medicos?nombre=${busqueda}`);
        if (!response.ok) throw new Error('Error al buscar médicos');
        const data = await response.json();
        setMedicosReal(data); 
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


  useEffect(() => {
    if (esPorMedico) return;

    const obtenerTodosLosMedicos = async () => {
      try {
        setCargando(true);
        const response = await fetch(`http://localhost:3000/medicos`);
        if (!response.ok) throw new Error('Error al buscar médicos');
        const data = await response.json();
        setMedicosReal(data);
      } catch (err) {
        console.error("Error en la integración:", err);
      } finally {
        setCargando(false);
      }
    };

    obtenerTodosLosMedicos();
  }, [esPorMedico]);

  // Extraemos dinámicamente las especialidades únicas de los médicos traídos
  const especialidadesDisponibles = Array.from(
    new Set(medicosReal.flatMap(medico => medico.servicios?.map(s => s.nombre) || []))
  ).sort();

  // Filtramos a los médicos que ofrecen la especialidad seleccionada
  const medicosConEspecialidad = medicosReal.filter(m => 
    m.servicios?.some(s => s.nombre === especialidadSeleccionada)
  );

  const handleAvanzar = () => {
    // Ambos flujos ahora garantizan tener un médico y un servicio seleccionados
    if (!seleccionado || !servicioDelMedico) return;
    onAvanzar({ medico: seleccionado, servicio: servicioDelMedico });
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
        //VISTA DE BUSCAR POR MEDICO
        <div className="step-busqueda-medico">
          <input
            type="text"
            placeholder="Buscar médico..."
            value={busqueda}
            onChange={e => { 
              setBusqueda(e.target.value); 
              setSeleccionado(null); 
              setServicioDelMedico(null); 
            }}
            className="step-busqueda-input"
          />
          <div className="step-busqueda-resultados">
            {medicosReal.map(medico => (
              <div
                key={medico.id}
                className={`step-busqueda-item ${seleccionado?.id === medico.id ? 'seleccionado' : ''}`}
                onClick={() => {
                  setSeleccionado(medico);
                  setServicioDelMedico(null); // Resetea el servicio al cambiar de médico
                }}
              >
                <span className="step-busqueda-item-icono">👨‍⚕️</span>
                <div>
                  <p className="step-busqueda-item-nombre">{medico.nombre} {medico.apellido || ''}</p>
                  <p className="step-busqueda-item-sub">
                    {medico.servicios?.length > 0 
                    ? medico.servicios.map(s => s.nombre).join(' • ') 
                    : (medico.especialidad || 'Profesional')}
                 </p>
                </div>
              </div>
            ))}
            
            {!cargando && medicosReal.length === 0 && busqueda && (
              <p style={{ color: '#666', padding: '1rem' }}>No se encontraron profesionales con ese nombre.</p>
            )}
          </div>

          {seleccionado && (
            <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
              <h4 style={{ margin: '0 0 1rem 0', color: '#1e293b' }}>
                ¿Qué práctica te vas a realizar con {seleccionado.nombre}?
              </h4>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {seleccionado.servicios?.length > 0 ? (
                  seleccionado.servicios.map(servicio => (
                    <button
                      key={servicio.id}
                      className={`step-servicio-chip ${servicioDelMedico?.id === servicio.id ? 'seleccionado' : ''}`}
                      onClick={() => setServicioDelMedico(servicio)}
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '20px',
                        border: servicioDelMedico?.id === servicio.id ? '2px solid #008BEA' : '1px solid #cbd5e1',
                        backgroundColor: servicioDelMedico?.id === servicio.id ? '#e0f2fe' : 'white',
                        cursor: 'pointer'
                      }}
                    >
                      {servicio.nombre} - ${servicio.costoServicio || 0}
                    </button>
                  ))
                ) : (
                  <p style={{ color: '#e74c3c', fontSize: '0.9rem' }}>Este profesional no tiene prácticas cargadas.</p>
                )}
              </div>
            </div>
          )}

        </div>
      ) : (
        //BUSQUEDA POR ESPECIALIDAD
        <div className="step-busqueda-servicios-wrapper">
          {cargando ? (
             <p style={{ color: '#1a73e8', textAlign: 'center' }}>Cargando especialidades...</p>
          ) : (
            <>
              <div className="step-busqueda-servicios">
                {especialidadesDisponibles.map(servicio => (
                  <button
                    key={servicio}
                    className={`step-servicio-chip ${especialidadSeleccionada === servicio ? 'seleccionado' : ''}`}
                    onClick={() => {
                      setEspecialidadSeleccionada(servicio);
                      setSeleccionado(null); // Resetea el médico si cambia de especialidad
                      setServicioDelMedico(null);
                    }}
                  >
                    {servicio}
                  </button>
                ))}
                {especialidadesDisponibles.length === 0 && (
                  <p style={{ color: '#665' }}>No hay servicios cargados en el sistema.</p>
                )}
              </div>

              {especialidadSeleccionada && (
                <div style={{ marginTop: '2rem', textAlign: 'left' }}>
                  <h4 style={{ marginBottom: '1rem', color: '#1e293b' }}>
                    Profesionales disponibles para {especialidadSeleccionada}:
                  </h4>
                  <div className="step-busqueda-resultados">
                    {medicosConEspecialidad.map(medico => (
                      <div
                        key={medico.id}
                        className={`step-busqueda-item ${seleccionado?.id === medico.id ? 'seleccionado' : ''}`}
                        onClick={() => {
                          setSeleccionado(medico);
                          // Asignamos automáticamente el servicio correspondiente de este médico
                          const servElegido = medico.servicios.find(s => s.nombre === especialidadSeleccionada);
                          setServicioDelMedico(servElegido);
                        }}
                      >
                        <span className="step-busqueda-item-icono">👨‍⚕️</span>
                        <div>
                          <p className="step-busqueda-item-nombre">{medico.nombre} {medico.apellido || ''}</p>
                          <p className="step-busqueda-item-sub">
                            Costo: ${medico.servicios.find(s => s.nombre === especialidadSeleccionada)?.costoServicio || 0}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <div className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder}>← Volver</button>
        <button
          className="btn-primario"
          onClick={handleAvanzar}
          disabled={esPorMedico ? (!seleccionado || !servicioDelMedico) : !seleccionado}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}

export default StepBusqueda;