// src/features/wizard/steps/Busqueda/StepBusqueda.jsx
import React, { useState, useEffect } from 'react';
import './StepBusqueda.css';

/*
const SERVICIOS_MOCK = [
  'Cardiología', 'Neurología', 'Pediatría', 'Odontología',
  'Traumatología', 'Oftalmología', 'Dermatología', 'Clínica Médica'
]; */

const ListSkeleton = () => (
  <div style={{ opacity: 0.8, width: '100%' }}>
    {[1, 2, 3].map(i => (
      <div key={i} className="step-busqueda-item" style={{ border: '1px solid #e1e8ed', cursor: 'default', pointerEvents: 'none' }}>
        <span className="step-busqueda-item-icono" style={{ background: '#e2e8f0', borderRadius: '50%', width: '32px', height: '32px', display: 'inline-block' }}></span>
        <article style={{ width: '80%' }}>
          <div className="skeleton-text medium" style={{ height: '14px', marginBottom: '8px' }}></div>
          <div className="skeleton-text short" style={{ height: '10px' }}></div>
        </article>
      </div>
    ))}
  </div>
);

const ChipsSkeleton = () => (
  <div className="step-chips-container" style={{ opacity: 0.8, display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
    {[1, 2, 3, 4].map(i => (
      <div key={i} className="skeleton-btn" style={{ width: '120px', height: '38px', borderRadius: '20px' }}></div>
    ))}
  </div>
);

const ItemMedico = ({ medico, isSeleccionado, onClick, subtexto }) => {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <li 
      className={`step-busqueda-item ${isSeleccionado ? 'seleccionado' : ''}`} 
      onClick={onClick}
      onKeyDown={handleKeyDown}
      tabIndex="0"
      role="option"
      aria-selected={isSeleccionado}
    >
      <span className="step-busqueda-item-icono" role="img" aria-label="Icono de médico">👨‍⚕️</span>
      <article>
        <p className="step-busqueda-item-nombre">
          {medico.nombre} {medico.apellido || ''}
        </p>
        <p className="step-busqueda-item-sub">{subtexto}</p>
      </article>
    </li>
  );
};

const ChipOpcion = ({ label, isSeleccionado, onClick }) => (
  <button className={`step-servicio-chip ${isSeleccionado ? 'seleccionado' : ''}`} onClick={onClick}> 
    {label}
  </button>
);

const VistaBuscarMedico = ({busqueda, medicosReal, seleccionado, cargando, servicioDelMedico, setBusqueda, setSeleccionado, setServicioDelMedico, setPagina, setMedicosReal, pagina, totalPaginas}) => { 
  const numerosPaginas = Array.from({ length: totalPaginas }, (_, i) => i + 1);
  return(
    <section className="step-busqueda-medico">
      <input
        type="text"
        placeholder="Buscar médico..."
        value={busqueda}
        onChange={e => { 
          setBusqueda(e.target.value); 
          setSeleccionado(null); 
          setServicioDelMedico(null); 
          setPagina(1); 
          setMedicosReal([]);
        }}
        className="step-busqueda-input"
        aria-label="Buscar médico por nombre"
      />
      
      {cargando ? (
        <ListSkeleton />
      ) : (
        <ul className="step-busqueda-resultados" role="listbox" aria-label="Médicos encontrados">
          {medicosReal.map(medico => (
            <ItemMedico
              key={medico.id}
              medico={medico}
              isSeleccionado={seleccionado?.id === medico.id}
              onClick={() => {
                setSeleccionado(medico);
                setServicioDelMedico(null);
              }}
              subtexto={
                medico.servicios?.length > 0 
                  ? medico.servicios.map(s => s.nombre).join(' • ') 
                  : (medico.especialidad || 'Profesional')
              }
            />
          ))}
          
          {!cargando && medicosReal.length === 0 && busqueda && (
            <li className="step-mensaje-vacio">No se encontraron profesionales con ese nombre.</li>
          )}
        </ul>
      )}
      {totalPaginas > 1 && (
        <div className="paginacion-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', margin: '1rem 0' }}>
          
          {/* Flecha Izquierda */}
          <button 
            type="button" 
            className="btn-secundario" 
            style={{ padding: '0.4rem 0.8rem', minWidth: '40px' }}
            disabled={pagina === 1}
            onClick={() => setPagina(prev => prev - 1)}
          >
            ←
          </button>

          {/* Números de páginas */}
          {numerosPaginas.map(num => (
            <button
              key={num}
              type="button"
              className={pagina === num ? "btn-primario" : "btn-secundario"}
              style={{ 
                padding: '0.4rem 0.8rem', 
                minWidth: '40px',
                backgroundColor: pagina === num ? '#1a73e8' : '#fff',
                color: pagina === num ? '#fff' : '#1a73e8'
              }}
              onClick={() => setPagina(num)}
            >
              {num}
            </button>
          ))}

          {/* Flecha Derecha */}
          <button 
            type="button" 
            className="btn-secundario" 
            style={{ padding: '0.4rem 0.8rem', minWidth: '40px' }}
            disabled={pagina === totalPaginas}
            onClick={() => setPagina(prev => prev + 1)}
          >
            →
          </button>
        </div>
      )}
       

      {seleccionado && (
        <section className="step-practicas-wrapper">
          <h4 className="step-seccion-titulo">
            ¿Qué práctica te vas a realizar con {seleccionado.nombre}?
          </h4>
          
          <menu className="step-chips-container">
            {seleccionado.servicios?.length > 0 ? (
              seleccionado.servicios.map(servicio => (
                <ChipOpcion
                  key={servicio.id}
                  label={`${servicio.nombre} - $${servicio.costoServicio || 0}`}
                  isSeleccionado={servicioDelMedico?.id === servicio.id}
                  onClick={() => setServicioDelMedico(servicio)}
                />
              ))
            ) : (<p className="step-mensaje-error">Este profesional no tiene prácticas cargadas.</p>)
            }
          </menu>
        </section>
      )}
    </section>
  );
}

const VistaBuscarEspecialidad = ({especialidadesDisponibles, especialidadSeleccionada, medicosConEspecialidad, seleccionado, cargando, setEspecialidadSeleccionada, setSeleccionado, setServicioDelMedico, handleElegirEspecialidad}) => {
  return(
    <section className="step-busqueda-servicios-wrapper">
      {cargando ? (
        <ChipsSkeleton />
      ) : 
      (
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
  );
}

function StepBusqueda({ tipo, onAvanzar, onRetroceder }) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  
  const [servicioDelMedico, setServicioDelMedico] = useState(null);
  const [especialidadSeleccionada, setEspecialidadSeleccionada] = useState(null);

  const [especialidadesDisponibles, setEspecialidadesDisponibles] = useState([]);
  const [medicosReal, setMedicosReal] = useState([]);
  const [cargando, setCargando] = useState(false);

  const esPorMedico = tipo === 'medico';

  //paginado
  const [pagina, setPagina] = useState(1);
  const [tieneMasMedicos, setTieneMasMedicos] = useState(false);
  const LIMITE_MEDICOS = 5; // Traemos de a 5

  useEffect(() => {
    const fetchMedicos = async (url) => {
      try {
        setCargando(true);
        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al buscar médicos');
        const data = await response.json();
        
        const todosLosMedicos = data.medicos || data;

        const indiceInicial = (pagina - 1) * LIMITE_MEDICOS;
        const indiceFinal = indiceInicial + LIMITE_MEDICOS;
        
        const medicosDeLaPagina = todosLosMedicos.slice(indiceInicial, indiceFinal);
        setMedicosReal(medicosDeLaPagina);
        
        const totalPaginas = Math.ceil(todosLosMedicos.length / LIMITE_MEDICOS);
        setTieneMasMedicos(totalPaginas); 
      } catch (err) {
        console.error("Error en la integración:", err);
      } finally {
        setCargando(false);
      }
    };

    if (esPorMedico) {
      if (busqueda.trim() !== "") {
        const timeoutId = setTimeout(() => {
          fetchMedicos(`http://localhost:3000/medicos?nombre=${busqueda}&limite=${LIMITE_MEDICOS}&pagina=${pagina}`);
        }, 300);
        return () => clearTimeout(timeoutId);
      } else {
        fetchMedicos(`http://localhost:3000/medicos?limite=${LIMITE_MEDICOS}&pagina=${pagina}`);
      }
    } else {
      const fetchEspecialidades = async () => {
        try {
          setCargando(true);
          const response = await fetch('http://localhost:3000/servicios');
          const data = await response.json();
          setEspecialidadesDisponibles(data);
        } catch (err) {
          console.error("Error trayendo especialidades:", err);
        } finally {
          setCargando(false);
        }
      };
      fetchEspecialidades();
    }
  }, [busqueda, esPorMedico, pagina]);

  const handleElegirEspecialidad = async (especialidadStr) => {
    setEspecialidadSeleccionada(especialidadStr);
    setSeleccionado(null); 
    setServicioDelMedico(null);
    setCargando(true);

    try {
      const response = await fetch(`http://localhost:3000/medicos?especialidad=${especialidadStr}`);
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
      <h2 className="step-titulo">
        {esPorMedico ? '¿Qué médico buscás?' : '¿Qué servicio necesitás?'}
      </h2>
      <p className="step-subtitulo">
        {esPorMedico ? 'Ingresá el nombre del profesional' : 'Seleccioná una especialidad o práctica'}
      </p>

      {esPorMedico ? (
        //VISTA DE BUSCAR POR MEDICO
        <VistaBuscarMedico 
          busqueda={busqueda} 
          medicosReal={medicosReal} 
          seleccionado={seleccionado}
          cargando={cargando}
          servicioDelMedico={servicioDelMedico}
          setBusqueda={setBusqueda}
          setSeleccionado={setSeleccionado}
          setServicioDelMedico={setServicioDelMedico}
          setPagina={setPagina}
          setMedicosReal={setMedicosReal}
          pagina={pagina}               
          totalPaginas={tieneMasMedicos}> 
        </VistaBuscarMedico>
      ) : (
        //BUSQUEDA POR ESPECIALIDAD
        <VistaBuscarEspecialidad
          especialidadesDisponibles = {especialidadesDisponibles} 
          especialidadSeleccionada = {especialidadSeleccionada}
          medicosConEspecialidad = {medicosConEspecialidad} 
          seleccionado = {seleccionado}
          cargando = {cargando}
          setEspecialidadSeleccionada = {setEspecialidadSeleccionada}
          setSeleccionado = {setSeleccionado}
          setServicioDelMedico = {setServicioDelMedico}
          handleElegirEspecialidad = {handleElegirEspecialidad}>
        </VistaBuscarEspecialidad>
      )}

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

export default StepBusqueda;