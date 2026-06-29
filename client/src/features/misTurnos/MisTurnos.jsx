import React, { useState, useEffect } from 'react';
import './MisTurnos.css';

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
      const res = await fetch(`http://localhost:3000/pacientes/${PACIENTE_ID}/turnos`);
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
      const res = await fetch(`http://localhost:3000/turnos/${turnoACancelar.id}`, {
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
    return (
      <div className="mis-turnos-container">
        <h2 className="tablero-titulo">📅 Mis Turnos</h2>
        <section className="mis-turnos-seccion" style={{ opacity: 0.8 }}>
          <h3 className="mis-turnos-seccion-titulo">Próximos turnos</h3>
          <div className="turnos-grid">
            {[1, 2, 3].map(i => (
              <div key={i} className="turno-card" style={{ border: '1px solid #e1e8ed', boxShadow: 'none' }}>
                <div className="skeleton-text medium" style={{ height: '24px', marginBottom: '1.25rem' }}></div>
                <div className="skeleton-text long"></div>
                <div className="skeleton-text long"></div>
                <div className="skeleton-text short"></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }
  if (error) return <div className="mensaje-error">Error: {error}</div>;

  return (
    <div className="mis-turnos-container">
      <h2 className="tablero-titulo">📅 Mis Turnos</h2>

      {mensajeExito && <div className="mensaje-exito">{mensajeExito}</div>}

      {/* ---- Próximos turnos (detalle completo) ---- */}
      <section className="mis-turnos-seccion">
        <h3 className="mis-turnos-seccion-titulo">Próximos turnos</h3>
        {turnosFuturos.length === 0 ? (
          <div className="mensaje-vacio">No tenés próximos turnos.</div>
        ) : (
          <div className="turnos-grid">
            {turnosFuturos.map((turno) => (
              <div key={turno.id} className="turno-card">
                <div className="turno-header">
                  <h3 className="turno-fecha-hora">{turno.fecha} - {turno.hora} hs</h3>
                  <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                    {turno.estado || 'RESERVADO'}
                  </span>
                </div>
                <div className="turno-body">
                  <p><strong>Médico:</strong> {turno.medico ? `${turno.medico.nombre} ${turno.medico.apellido}` : 'No asignado'}</p>
                  <p><strong>Servicio:</strong> {turno.especialidad || 'No especificado'}</p>
                  <p><strong>Sede:</strong> {turno.sede}</p>
                </div>
                {turno.costoFinal !== undefined && (
                  <div className="turno-costo">Costo Final: ${turno.costoFinal}</div>
                )}
                {esCancelable(turno.estado) && (
                  <button className="btn-cancelar" onClick={() => abrirModal(turno)}>
                    Cancelar turno
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---- Pasados (últimos 3 meses, vista resumida) ---- */}
      <section className="mis-turnos-seccion">
        <h3 className="mis-turnos-seccion-titulo">Turnos pasados (últimos 3 meses)</h3>
        {turnosPasados.length === 0 ? (
          <div className="mensaje-vacio">No hay turnos en los últimos 3 meses.</div>
        ) : (
          <ul className="turnos-resumen-lista">
            {turnosPasados.map((turno) => (
              <li key={turno.id} className="turno-resumen-item">
                <span className="turno-resumen-fecha">{turno.fecha} - {turno.hora} hs</span>
                <span className="turno-resumen-detalle">
                  {turno.medico ? `${turno.medico.nombre} ${turno.medico.apellido}` : 'Sin médico'} · {turno.especialidad || 'Servicio'}
                </span>
                <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                  {turno.estado}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ---- Modal de confirmación ---- */}
      {turnoACancelar && (
        <div className="modal-overlay" onClick={cerrarModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <h3 id="modal-title">¿Cancelar este turno?</h3>
            <p>
              {turnoACancelar.fecha} - {turnoACancelar.hora} hs<br />
              {turnoACancelar.medico && `${turnoACancelar.medico.nombre} ${turnoACancelar.medico.apellido}`}
            </p>
            <textarea
              className="modal-motivo"
              placeholder="Motivo (opcional)"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
            {errorModal && <div className="mensaje-error">{errorModal}</div>}
            <div className="modal-botones">
              <button className="btn-secundario" onClick={cerrarModal} disabled={cancelando}>
                Volver
              </button>
              <button className="btn-cancelar" onClick={confirmarCancelacion} disabled={cancelando}>
                {cancelando ? 'Cancelando...' : 'Confirmar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MisTurnos;