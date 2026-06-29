import React, { useState, useEffect } from 'react';
import './TableroTurnos.css';

const TableroTurnos = () => {
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [reservandoId, setReservandoId] = useState(null); 
  
  // Estado de alerta para feedback visual en vez de alert()
  const [alerta, setAlerta] = useState(null); // { tipo: 'exito' | 'error', mensaje: '' }
  
  // Nuevos estados para la paginación
  const [pagina, setPagina] = useState(1);
  const [totalTurnos, setTotalTurnos] = useState(0);
  const limite = 9; // Queremos ver de a 9 turnos

  const pacienteId = 1; 

  const handleKeyDown = (e, callback) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      callback();
    }
  };

  const cargarTurnos = async () => {
    try {
      setCargando(true);
      // Le agregamos "limite" y "pagina" a la URL de tu backend
      const response = await fetch(`http://localhost:3000/turnos?pacienteId=${pacienteId}&limite=${limite}&pagina=${pagina}`);
      
      if (!response.ok) throw new Error('Error al obtener los turnos del servidor');
      const data = await response.json();
      
      setTurnos(data.turnos || []);
      // Guardamos el total de turnos que nos devuelve el backend
      setTotalTurnos(data.totalTurnos || 0); 
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  // Agregamos "pagina" al arreglo de dependencias para que recargue cuando cambies de página
  useEffect(() => {
    cargarTurnos();
  }, [pacienteId, pagina]);

  const handleReservar = async (turno) => {
    if (turno.estado !== 'DISPONIBLE' || reservandoId === turno.id) return;

    const servicioId = turno.medico?.servicios?.[0]?.id; 
    if (!servicioId) {
      alert('El médico no tiene servicios configurados para reservar.');
      return;
    }

    setReservandoId(turno.id);

    try {
      const response = await fetch('http://localhost:3000/turnos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          espacioId: turno.id,
          pacienteId: pacienteId,
          medicoId: turno.medico.id,
          servicioId: servicioId 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al reservar el turno');
      }

      setAlerta({ tipo: 'exito', mensaje: '¡Turno reservado con éxito!' });
      setTimeout(() => setAlerta(null), 4000);
    } catch (error) {
      setAlerta({ tipo: 'error', mensaje: `Mensaje del servidor: ${error.message}` });
      setTimeout(() => setAlerta(null), 5000);
    } finally {
      setReservandoId(null);
      cargarTurnos();
    }
  };

  // Calculamos cuántas páginas hay en total redondeando hacia arriba
  const totalPaginas = Math.ceil(totalTurnos / limite);

  if (cargando && turnos.length === 0) {
    return (
      <div className="tablero-container">
        <h2 className="tablero-titulo">📅 Mis Turnos</h2>
        <div className="turnos-grid">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="turno-card" style={{ opacity: 0.8, boxShadow: 'none' }}>
              <div className="skeleton-text medium" style={{ height: '24px', marginBottom: '1.25rem' }}></div>
              <div className="skeleton-text long"></div>
              <div className="skeleton-text long"></div>
              <div className="skeleton-text short"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (error) return <div className="mensaje-error">Error: {error}</div>;

  return (
    <div className="tablero-container">
      <h2 className="tablero-titulo">📅 Mis Turnos</h2>
      
      {alerta && (
        <div className={`alerta-banner ${alerta.tipo}`} role="alert">
          <span>{alerta.mensaje}</span>
          <button className="alerta-close-btn" onClick={() => setAlerta(null)} aria-label="Cerrar alerta">×</button>
        </div>
      )}
      
      {turnos.length === 0 ? (
        <div className="mensaje-vacio">No hay turnos para mostrar.</div>
      ) : (
        <>
          <div className="turnos-grid">
            {turnos.map((turno) => {
              const nombresServicios = turno.medico?.servicios?.length > 0 
                ? turno.medico.servicios.map(s => s.nombre).join(', ')
                : 'No especificado';

              const estaProcesando = reservandoId === turno.id;
              const esDisponible = turno.estado === 'DISPONIBLE' && !estaProcesando;

              return (
                <div 
                  key={turno.id} 
                  className="turno-card"
                  onClick={() => handleReservar(turno)}
                  onKeyDown={(e) => handleKeyDown(e, () => handleReservar(turno))}
                  role="button"
                  tabIndex={esDisponible ? 0 : -1}
                  aria-label={`Turno el ${turno.fecha} a las ${turno.hora} con médico ${turno.medico?.nombre || ''}. Estado: ${estaProcesando ? 'Reservando...' : (turno.estado || 'Disponible')}`}
                  style={{ 
                    cursor: esDisponible ? 'pointer' : 'default',
                    opacity: estaProcesando ? 0.6 : 1 
                  }} 
                >
                  <div className="turno-header">
                    <h3 className="turno-fecha-hora">{turno.fecha} - {turno.hora} hs</h3>
                    <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                      {estaProcesando ? 'PROCESANDO...' : (turno.estado || 'DISPONIBLE')}
                    </span>
                  </div>
                  
                  <div className="turno-body">
                    <p><strong>Médico:</strong> {turno.medico ? `${turno.medico.nombre} ${turno.medico.apellido}` : 'No asignado'}</p>
                    <p><strong>Servicio:</strong> {nombresServicios}</p>
                    <p><strong>Sede:</strong> {turno.sede}</p>
                  </div>

                  {turno.costoFinal !== undefined && (
                     <div className="turno-costo">Costo Final: ${turno.costoFinal}</div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Controles de Paginación */}
          {totalPaginas > 1 && (
            <div className="paginacion-container">
              <button 
                className="btn-paginacion" 
                onClick={() => setPagina(pagina - 1)} 
                disabled={pagina === 1}
              >
                Anterior
              </button>
              
              <span className="paginacion-info">
                Página {pagina} de {totalPaginas}
              </span>
              
              <button 
                className="btn-paginacion" 
                onClick={() => setPagina(pagina + 1)} 
                disabled={pagina === totalPaginas}
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TableroTurnos;