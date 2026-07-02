// src/features/wizard/steps/Turno/StepTurnos.jsx
import React, { useState, useEffect } from 'react';
import './StepTurnos.css';

const formatearFechaDesdeBackend = (fechaTexto) => {
  try {
    if (fechaTexto && typeof fechaTexto === 'string' && fechaTexto.includes(" de ")) {
      const partes = fechaTexto.split(" de ");
      const dia = partes[0].trim().padStart(2, '0');
      const mesNombre = partes[1].toLowerCase().trim();
      const anio = partes[2].trim();
      
      const meses = {
        enero: '01', febrero: '02', marzo: '03', abril: '04', 
        mayo: '05', junio: '06', julio: '07', agosto: '08', 
        septiembre: '09', octubre: '10', noviembre: '11', diciembre: '12'
      };
      
      const mes = meses[mesNombre];
      if (mes) return `${anio}-${mes}-${dia}`;
    }
    return fechaTexto;
  } catch (e) {
    return fechaTexto;
  }
};

function StepTurnos({ seleccion, onRetroceder, onReiniciar }) {
  const [turnoSeleccionado, setTurnoSeleccionado] = useState(null);
  const [confirmando, setConfirmando] = useState(false);
  const [reservado, setReservado] = useState(false);
  
  const [turnosDelDia, setTurnosDelDia] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState(null);

  // Escuchar tecla Escape para cerrar modal de confirmacion
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setConfirmando(false);
      }
    };
    if (confirmando) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [confirmando]);

  const handleKeyDownCard = (e, targetTurno) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setTurnoSeleccionado(targetTurno);
    }
  };

  const fechaFormateada = seleccion.fecha?.toLocaleDateString('es-AR', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  //  todos los turnos del médico y los filtra para este día específico
  useEffect(() => {
    const cargarHorariosDisponibles = async () => {
      if (!seleccion.medico?.id || !seleccion.fecha) return;

      try {
        setCargando(true);
        setErrorServidor(null);
        
        const response = await fetch(`http://localhost:3000/turnos?medicoId=${seleccion.medico.id}&limite=100`);
        if (!response.ok) throw new Error('Error al obtener los espacios de agenda del servidor');
        
        const data = await response.json();
        const todosLosTurnos = data.turnos || [];

        const offset = seleccion.fecha.getTimezoneOffset();
        const fechaLocal = new Date(seleccion.fecha.getTime() - (offset * 60 * 1000));
        const fechaStringBuscada = fechaLocal.toISOString().split('T')[0];

        const filtrados = todosLosTurnos.filter(turno => {
          const coincideFecha = formatearFechaDesdeBackend(turno.fecha) === fechaStringBuscada;
          const estaDisponible = turno.estadoActual === 'DISPONIBLE' || !turno.estadoActual;
          return coincideFecha && estaDisponible;
        });

        filtrados.sort((a, b) => a.hora.localeCompare(b.hora));

        setTurnosDelDia(filtrados);
      } catch (err) {
        setErrorServidor(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarHorariosDisponibles();
  }, [seleccion.fecha, seleccion.medico]);

  //  PERSISTENCIA: Registra el turno real en la Base de Datos
  const handleConfirmar = async () => {
    setGuardando(true);
    setErrorServidor(null);

    try {
      const idServicioRaw = seleccion.servicio?.id || seleccion.servicio?._id || seleccion.medico?.servicios?.[0]?.id || 1;
      
      const idServicioNumerico = parseInt(idServicioRaw) || 1;

      const cuerpoPeticion = {
        espacioId: turnoSeleccionado.id,
        pacienteId: 1, // ID fijo temporal para la entrega
        medicoId: seleccion.medico.id,
        servicioId: idServicioNumerico 
      };


      const response = await fetch('http://localhost:3000/turnos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpoPeticion),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'No se pudo registrar la reserva en el sistema');
      }

      setReservado(true);
    } catch (error) {
      setErrorServidor(error.message);
    } finally {
      setGuardando(false);
      setConfirmando(false);
    }
  };

  if (reservado) {
    return (
      <div className="step-turnos-exito">
        <span className="step-turnos-exito-icono">✅</span>
        <h2>¡Turno confirmado con éxito!</h2>
        <p>Tu cita con <strong>{seleccion.medico?.nombre} {seleccion.medico?.apellido || ''}</strong> el día <strong>{fechaFormateada}</strong> a las <strong>{turnoSeleccionado.hora} hs</strong> para un servicio de <strong>{seleccion.servicio?.nombre}</strong> ya fue agendada!</p>
        <button className="btn-primario" onClick={onReiniciar}>Reservar otro turno</button>
      </div>
    );
  }

  return (
    <div className="step-turnos-container">
      <h2 className="step-titulo">Turnos disponibles</h2>
      <p className="step-subtitulo">📅 {fechaFormateada}</p>

      {errorServidor && (
        <div style={{ backgroundColor: '#fadbd8', color: '#e74c3c', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
          <strong>⚠️ Error del sistema:</strong> {errorServidor}
        </div>
      )}

      {cargando ? (
        <div className="step-turnos-grilla" style={{ opacity: 0.8 }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="step-turno-card" style={{ cursor: 'default', pointerEvents: 'none' }}>
              <div className="skeleton-text short" style={{ height: '18px', marginBottom: '1rem' }}></div>
              <div className="skeleton-text long"></div>
              <div className="skeleton-text long"></div>
              <div className="skeleton-text short"></div>
            </div>
          ))}
        </div>
      ) : turnosDelDia.length === 0 ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#666' }}>
          No quedan espacios de agenda libres para este profesional en el día seleccionado.
        </div>
      ) : (
        <div className="step-turnos-grilla">
          {turnosDelDia.map(turno => (
            <div
              key={turno.id}
              className={`step-turno-card ${turnoSeleccionado?.id === turno.id ? 'seleccionado' : ''}`}
              onClick={() => setTurnoSeleccionado(turno)}
              onKeyDown={(e) => handleKeyDownCard(e, turno)}
              role="button"
              tabIndex="0"
              aria-selected={turnoSeleccionado?.id === turno.id}
              aria-label={`Horario ${turno.hora} en ${turno.sede || 'Sede Central'}. Costo: $${turno.monto?.toLocaleString('es-AR') || 0}.`}
            >
              <p className="step-turno-hora">{turno.hora} hs</p>
              <p><strong>Médico:</strong> {seleccion.medico?.nombre} {seleccion.medico?.apellido || ''}</p>
              <p><strong>Sede:</strong> {turno.sede || 'Sede Central'}</p>
              <p><strong>Servicio:</strong> {seleccion.servicio?.nombre}</p>
              {turno.monto !== undefined && (
                <p className="step-turno-costo">Costo: ${turno.monto.toLocaleString('es-AR')}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder} disabled={guardando}>← Volver</button>
        <button
          className="btn-primario"
          onClick={() => setConfirmando(true)}
          disabled={!turnoSeleccionado || cargando || guardando}
        >
          {guardando ? 'Reservando...' : 'Reservar →'}
        </button>
      </div>

      {confirmando && (
        <div className="step-modal-overlay" onClick={() => setConfirmando(false)}>
          <div className="step-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="confirm-modal-title">
            <h3 id="confirm-modal-title">Confirmar reserva</h3>
            <p>¿Confirmás el turno con <strong>{seleccion.medico?.nombre}</strong> el <strong>{fechaFormateada}</strong> a las <strong>{turnoSeleccionado?.hora} hs</strong>?</p>
            <p><strong>Servicio:</strong> {seleccion.servicio?.nombre}</p>
            <p><strong>Sede:</strong> {turnoSeleccionado.sede}</p>
            <div className="step-modal-botones">
              <button className="btn-secundario" onClick={() => setConfirmando(false)} disabled={guardando}>Cancelar</button>
              <button className="btn-primario" onClick={handleConfirmar} disabled={guardando}>
                {guardando ? 'Procesando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default StepTurnos;