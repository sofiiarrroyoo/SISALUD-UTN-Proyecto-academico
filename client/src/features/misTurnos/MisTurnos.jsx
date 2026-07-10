import React, { useState, useEffect } from 'react';
import './MisTurnos.css';
import SkeletonMisTurnos from './components/SkeletonMisTurnos.jsx';
import TurnosFuturos from './components/TurnosFuturos.jsx';
import TurnosPasados from './components/TurnosPasados.jsx';
import ModalCancelarTurno from './components/ModalCancelarTurno.jsx';


const PACIENTE_ID = 1; // Por ahora, por consigna no hay sesion del paciente

const MESES = {
  enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
  julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11,
};

// Mandamos la fecha y el backend la devuelve como texto
const parsearFecha = (fechaStr) => {
  const partes = fechaStr?.split(' de ');
  if (!partes || partes.length !== 3) return null;
  const dia = parseInt(partes[0]);
  const mes = MESES[partes[1].toLowerCase()];
  const anio = parseInt(partes[2]);
  if (isNaN(dia) || mes === undefined || isNaN(anio)) return null;
  return new Date(anio, mes, dia);
};

// Solo se cancela un turno reservado o confirmado
const esCancelable = (estado) => estado === 'RESERVADO' || estado === 'CONFIRMADO';

const MisTurnos = () => {
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Estado del modal de cancelación
  const [turnoACancelar, setTurnoACancelar] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [cancelando, setCancelando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);
  const [mensajeExito, setMensajeExito] = useState(null);

  const cargarTurnos = async () => {
    try {
      setCargando(true);
      setError(null);
      const res = await fetch(`${process.env.REACT_APP_API_URL}/pacientes/${PACIENTE_ID}/turnos`);
      if (!res.ok) throw new Error('Error al obtener los turnos');
      const data = await res.json();
      setTurnos(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTurnos();
  }, []);

  // Escuchar tecla Escape para cerrar modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        cerrarModal();
      }
    };
    if (turnoACancelar) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [turnoACancelar]);

  // Separamos futuros y pasados (últimos 3 meses)
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const hace3Meses = new Date(hoy);
  hace3Meses.setMonth(hace3Meses.getMonth() - 3);

  const turnosFuturos = turnos
    .filter((t) => {
      const f = parsearFecha(t.fecha);
      return f && f >= hoy;
    })
    .sort((a, b) => parsearFecha(a.fecha) - parsearFecha(b.fecha));

  const turnosPasados = turnos
    .filter((t) => {
      const f = parsearFecha(t.fecha);
      return f && f < hoy && f >= hace3Meses;
    })
    .sort((a, b) => parsearFecha(b.fecha) - parsearFecha(a.fecha));

  const confirmarCancelacion = async () => {
    setCancelando(true);
    setErrorModal(null);
    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/turnos/${turnoACancelar.id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rol: 'PACIENTE',
          usuarioId: PACIENTE_ID,
          medicoId: turnoACancelar.medico?.id,
          motivo: motivo || 'Cancelación del paciente',
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'No se pudo cancelar el turno');
      }
      cerrarModal();
      setMensajeExito('Turno cancelado correctamente.');
      setTimeout(() => setMensajeExito(null), 4000);
      cargarTurnos();
    } catch (err) {
      setErrorModal(err.message);
    } finally {
      setCancelando(false);
    }
  };

  const abrirModal = (turno) => {
    setTurnoACancelar(turno);
    setMotivo('');
    setErrorModal(null);
    setMensajeExito(null);
  };

  const cerrarModal = () => {
    setTurnoACancelar(null);
    setMotivo('');
    setErrorModal(null);
  };

  if (cargando) {
    return <SkeletonMisTurnos />;
  }
  if (error) return <div className="mensaje-error">Error: {error}</div>;

  return (
    <div className="mis-turnos-container">
      <h2 className="tablero-titulo">📅 Mis Turnos</h2>

      {mensajeExito && <div className="mensaje-exito">{mensajeExito}</div>}

      <TurnosFuturos turnos={turnosFuturos} onAbrirModal={abrirModal} />

      <TurnosPasados turnos={turnosPasados} />

      <ModalCancelarTurno
        turno={turnoACancelar}
        motivo={motivo}
        cancelando={cancelando}
        errorModal={errorModal}
        onCerrar={cerrarModal}
        onConfirmar={confirmarCancelacion}
        onMotivoChange={setMotivo}
      />
    </div>
  );
};

export default MisTurnos;