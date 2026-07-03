import React, { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import './StepCalendario.css';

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
      if (mes) {
        return `${anio}-${mes}-${dia}`;
      }
    }
    return fechaTexto;
  } catch (e) {
    return fechaTexto;
  }
};

function StepCalendario({ seleccion, onAvanzar, onRetroceder }) {
  const [fechaSeleccionada, setFechaSeleccionada] = useState(null);
  const [fechasDisponibles, setFechasDisponibles] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarAgendaMedico = async () => {
      if (!seleccion.medico?.id) {
        setError("No se especificó un médico válido.");
        setCargando(false);
        return;
      }

      try {
        setCargando(true);
        const response = await fetch(`http://localhost:3000/turnos?medicoId=${seleccion.medico.id}&limite=100`);
        
        if (!response.ok) throw new Error('Error al obtener la agenda');
        
        const data = await response.json();
        const turnosBackend = data.turnos || [];
        
        const fechasTraducidas = turnosBackend.map(turno => formatearFechaDesdeBackend(turno.fecha));
        
        const diasConTurno = [...new Set(fechasTraducidas)];
        setFechasDisponibles(diasConTurno);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarAgendaMedico();
    
  }, [seleccion.medico?.id]);

  const esFechaDisponible = (date) => {
    const offset = date.getTimezoneOffset();
    const fechaLocal = new Date(date.getTime() - (offset * 60 * 1000));
    const str = fechaLocal.toISOString().split('T')[0];
    
    return fechasDisponibles.includes(str);
  };

  const tileClassName = ({ date, view }) => {
    if (view === 'month' && esFechaDisponible(date)) {
      return 'fecha-disponible';
    }
    return null;
  };

  const tileDisabled = ({ date, view }) => {
    if (view === 'month') {
      return cargando || !esFechaDisponible(date);
    }
    return false;
  };

  const handleSeleccion = (date) => {
    setFechaSeleccionada(date);
  };

  const handleAvanzar = () => {
    if (!fechaSeleccionada) return;
    onAvanzar({ fecha: fechaSeleccionada });
  };

  return (
    <section className="step-calendario-container">
      <h2 className="step-titulo">Elegí una fecha para {seleccion.medico?.nombre || 'el profesional'}</h2>
      <p><strong>Servicio:</strong> {seleccion.servicio?.nombre}</p>
      
      {cargando ? (
        <div className="step-calendario-wrapper" style={{ opacity: 0.8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: '12px', width: '100%', maxWidth: '350px', margin: '0 auto' }}>
          <div className="skeleton-text" style={{ height: '30px', width: '180px' }}></div>
          <div className="skeleton-btn" style={{ height: '240px', width: '100%' }}></div>
        </div>
      ) : error ? (
        <article className="step-calendario-error">
          ⚠️ {error}
        </article>
      ) : (
        <div className="step-calendario-wrapper">
          <Calendar
            onChange={handleSeleccion}
            value={fechaSeleccionada}
            tileClassName={tileClassName}
            tileDisabled={tileDisabled}
            locale="es-AR"
          />
        </div>
      )}

      {fechaSeleccionada && !cargando && (
        <p className="step-calendario-seleccion">
          📅 Elegiste: <strong>{fechaSeleccionada.toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>
        </p>
      )}

      <nav className="step-botones">
        <button className="btn-secundario" onClick={onRetroceder}>← Volver</button>
        <button
          className="btn-primario"
          onClick={handleAvanzar}
          disabled={!fechaSeleccionada || cargando}
        >
          Continuar →
        </button>
      </nav>
    </section>
  );
}

export default StepCalendario;