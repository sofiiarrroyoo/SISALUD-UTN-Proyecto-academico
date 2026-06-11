import React, { useState, useEffect } from 'react';
import './TableroTurnos.css';

const TableroTurnos = () => {
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [reservandoId, setReservandoId] = useState(null); 
  
  // Nuevos estados para la paginación
  const [pagina, setPagina] = useState(1);
  const [totalTurnos, setTotalTurnos] = useState(0);
  const limite = 9; // Queremos ver de a 9 turnos

  const pacienteId = 1; 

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

      alert('¡Turno reservado con éxito!');
    } catch (error) {
      alert(`Mensaje del servidor: ${error.message}`);
    } finally {
      setReservandoId(null);
      cargarTurnos();
    }
  };

  // Calculamos cuántas páginas hay en total redondeando hacia arriba
  const totalPaginas = Math.ceil(totalTurnos / limite);

  if (cargando && turnos.length === 0) return <div className="mensaje-cargando">Cargando turnos...</div>;
  if (error) return <div className="mensaje-error">Error: {error}</div>;

  return (
    <div className="tablero-container">
      <h2 className="tablero-titulo">📅 Mis Turnos</h2>
      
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

              return (
                <div 
                  key={turno.id} 
                  className="turno-card"
                  onClick={() => handleReservar(turno)}
                  style={{ 
                    cursor: turno.estado === 'DISPONIBLE' && !estaProcesando ? 'pointer' : 'default',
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