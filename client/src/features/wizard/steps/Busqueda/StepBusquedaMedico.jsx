import React, { useState, useEffect } from 'react';
import './StepBusqueda.css';
import { ItemMedico, ChipOpcion, ListSkeleton } from './ComponentesBusqueda.jsx';

function StepBusquedaMedico({ onAvanzar, onRetroceder }) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  const [servicioDelMedico, setServicioDelMedico] = useState(null);
  const [medicosReal, setMedicosReal] = useState([]);
  const [cargando, setCargando] = useState(false);

  // paginado
  const [pagina, setPagina] = useState(1);
  const [tieneMasMedicos , setTieneMasMedicos ] = useState(0);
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

        setTieneMasMedicos(Math.ceil(todosLosMedicos.length / LIMITE_MEDICOS));
      } catch (err) {
        console.error("Error en la integración:", err);
      } finally {
        setCargando(false);
      }
    };

    if (busqueda.trim() !== "") {
      const timeoutId = setTimeout(() => {
        fetchMedicos(`${process.env.REACT_APP_API_URL}/medicos?nombre=${busqueda}&limite=${LIMITE_MEDICOS}&pagina=${pagina}`);
      }, 300);
      return () => clearTimeout(timeoutId);
    } else {
      fetchMedicos(`${process.env.REACT_APP_API_URL}/medicos?limite=${LIMITE_MEDICOS}&pagina=${pagina}`);
    }
  }, [busqueda, pagina]);

  const handleAvanzar = () => {
    if (!seleccionado || !servicioDelMedico) return;
    onAvanzar({ medico: seleccionado, servicio: servicioDelMedico });
  };

  const numerosPaginas = Array.from({ length: tieneMasMedicos }, (_, i) => i + 1);

  return (
    <div className="step-busqueda-container">
      <h2 className="step-titulo">¿Qué médico buscás?</h2>
      <p className="step-subtitulo">Ingresá el nombre del profesional</p>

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

        {tieneMasMedicos > 1 && (
          <div className="paginacion-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', margin: '1rem 0' }}>
            <button
              type="button"
              className="btn-secundario"
              style={{ padding: '0.4rem 0.8rem', minWidth: '40px' }}
              disabled={pagina === 1}
              onClick={() => setPagina(prev => prev - 1)}
            >
              ←
            </button>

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

            <button
              type="button"
              className="btn-secundario"
              style={{ padding: '0.4rem 0.8rem', minWidth: '40px' }}
              disabled={pagina === tieneMasMedicos}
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

export default StepBusquedaMedico;