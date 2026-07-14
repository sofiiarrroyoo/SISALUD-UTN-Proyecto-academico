// src/features/wizard/steps/Busqueda/StepBusquedaEspecialidad.jsx
import React, { useState, useEffect } from 'react';
import './StepBusqueda.css';
import { ItemMedico, ChipOpcion, ChipsSkeleton } from './ComponentesBusqueda.jsx';

function StepBusquedaEspecialidad({ onAvanzar, onRetroceder }) {
  const [seleccionado, setSeleccionado] = useState(null);
  const [servicioDelMedico, setServicioDelMedico] = useState(null);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(null);
  const [especialidadesDisponibles, setEspecialidadesDisponibles] = useState([]);
  const [medicosReal, setMedicosReal] = useState([]);
  const [cargando, setCargando] = useState(false);

  // Al entrar, traemos las especialidades disponibles
  useEffect(() => {
    const fetchEspecialidades = async () => {
      try {
        setCargando(true);
        const response = await fetch(`${process.env.REACT_APP_API_URL}/servicios`);
        //const response = await fetch('${process.env.REACT_APP_API_URL}/servicios');
        const data = await response.json();
        setEspecialidadesDisponibles(data);
      } catch (err) {
        console.error("Error trayendo especialidades:", err);
      } finally {
        setCargando(false);
      }
    };
    fetchEspecialidades();
  }, []);

  const handleElegirEspecialidad = async (especialidadStr) => {
    setEspecialidadSeleccionada(especialidadStr);
    setSeleccionado(null);
    setServicioDelMedico(null);
    setCargando(true);

    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/medicos?especialidad=${especialidadStr}`);
      const data = await response.json();

      const medicosFiltrados = data.filter(m =>
        m.servicios?.some(s => s.nombre === especialidadStr)
      );

      setMedicosReal(medicosFiltrados);
    } catch (err) {
      console.error(err);
    } finally {
      setCargando(false);
    }
  };

  const medicosConEspecialidad = medicosReal.filter(m =>
    m.servicios?.some(s => s.nombre === especialidadSeleccionada)
  );

  const handleAvanzar = () => {
    if (!seleccionado || !servicioDelMedico) return;
    onAvanzar({ medico: seleccionado, servicio: servicioDelMedico });
  };

  return (
    <div className="step-busqueda-container">
      <h2 className="step-titulo">¿Qué servicio necesitás?</h2>
      <p className="step-subtitulo">Seleccioná una especialidad o práctica</p>

      <section className="step-busqueda-servicios-wrapper">
        {cargando ? (
          <ChipsSkeleton />
        ) : (
          <>
            <menu className="step-busqueda-servicios step-chips-container" role="listbox" aria-label="Especialidades disponibles">
              {especialidadesDisponibles.map(servicio => (
                <ChipOpcion
                  key={servicio}
                  label={servicio}
                  isSeleccionado={especialidadSeleccionada === servicio}
                  onClick={() => handleElegirEspecialidad(servicio)}
                />
              ))}

              {especialidadesDisponibles.length === 0 && (
                <p className="step-mensaje-vacio">No hay servicios cargados en el sistema.</p>
              )}
            </menu>

            {especialidadSeleccionada && (
              <section className="step-resultados-wrapper">
                <h4 className="step-seccion-titulo">
                  Profesionales disponibles para {especialidadSeleccionada}:
                </h4>
                <ul className="step-busqueda-resultados" role="listbox" aria-label="Profesionales encontrados">
                  {medicosConEspecialidad.map(medico => (
                    <ItemMedico
                      key={medico.id}
                      medico={medico}
                      isSeleccionado={seleccionado?.id === medico.id}
                      onClick={() => {
                        setSeleccionado(medico);
                        const servElegido = medico.servicios.find(s => s.nombre === especialidadSeleccionada);
                        setServicioDelMedico(servElegido);
                      }}
                      subtexto={`Costo: $${medico.servicios.find(s => s.nombre === especialidadSeleccionada)?.costoServicio || 0}`}
                    />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </section>

      <div className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder}>← Volver</button>
        <button
          className="btn-primario"
          onClick={handleAvanzar}
          disabled={!seleccionado || !servicioDelMedico}
        >
          Continuar →
        </button>
      </div>
    </div>
  );
}

export default StepBusquedaEspecialidad;