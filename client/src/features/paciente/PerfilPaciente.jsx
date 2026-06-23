import React, { useState, useEffect } from 'react';
import './PerfilPaciente.css';

const PACIENTE_ID = 1;

const PerfilPaciente = () => {
  const [paciente, setPaciente] = useState(null);
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);

        const resPaciente = await fetch(`http://localhost:3000/pacientes/${PACIENTE_ID}`);
        if (!resPaciente.ok) throw new Error('Error al obtener los datos del paciente');
        const dataPaciente = await resPaciente.json();
        setPaciente(dataPaciente);

        const resTurnos = await fetch(`http://localhost:3000/turnos?pacienteId=${PACIENTE_ID}&limite=5&pagina=1`);
        if (!resTurnos.ok) throw new Error('Error al obtener los turnos del paciente');
        const dataTurnos = await resTurnos.json();
        setTurnos(dataTurnos.turnos || []);

      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  if (cargando) return <div className="mensaje-cargando">Cargando perfil...</div>;
  if (error) return <div className="mensaje-error">Error: {error}</div>;
  if (!paciente) return null;

  // BACKEND: requiere que GET /pacientes/:id devuelva el objeto 'plan' con su array 'coberturas'
  const coberturas = paciente.plan?.coberturas ?? [];

  return (
    <div className="perfil-container">
      <h2 className="tablero-titulo">👤 Mi Perfil</h2>

      <div className="perfil-seccion">
        <h3 className="perfil-seccion-titulo">Datos personales</h3>
        <p><strong>Nombre:</strong> {paciente.nombre} {paciente.apellido}</p>
        <p><strong>Email:</strong> {paciente.email}</p>
        <p><strong>ID de paciente:</strong> #{paciente.id}</p>
      </div>

      <div className="perfil-seccion">
        <h3 className="perfil-seccion-titulo">Plan de salud</h3>
        {/* BACKEND: requiere que el repositorio hidrate el campo 'plan' del paciente al obtenerlo por ID */}
        {paciente.plan ? (
          <>
            <p><strong>Plan N°:</strong> {paciente.planId}</p>
            {coberturas.length > 0 ? (
              <div className="perfil-coberturas">
                {coberturas.map((c, idx) => (
                  <div key={idx} className="perfil-cobertura-item">
                    <p className="perfil-especialidad">{c.especialidad}</p>
                    <span className={`turno-estado ${c.porcentaje === 100 ? 'confirmado' : c.porcentaje === 0 ? 'cancelado' : ''}`}>
                      {c.porcentaje === 100 ? 'Cubierta 100%' : c.porcentaje === 0 ? 'Sin cobertura' : `Parcial ${c.porcentaje}%`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: '#7f8c8d' }}>El plan no tiene coberturas registradas.</p>
            )}
          </>
        ) : (
          <p style={{ color: '#7f8c8d' }}>No hay información de plan disponible.</p>
        )}
      </div>

      <div className="perfil-seccion">
        <h3 className="perfil-seccion-titulo">Últimos turnos</h3>
        {turnos.length === 0 ? (
          <div className="mensaje-vacio">No hay turnos registrados.</div>
        ) : (
          // Reutiliza las clases turno-card, turno-header, turno-body, etc. de TableroTurnos.css
          <div className="turnos-grid">
            {turnos.map((turno) => {
              const nombresServicios = turno.medico?.servicios?.length > 0
                ? turno.medico.servicios.map(s => s.nombre).join(', ')
                : 'No especificado';

              return (
                <div key={turno.id} className="turno-card">
                  <div className="turno-header">
                    <h3 className="turno-fecha-hora">{turno.fecha} - {turno.hora} hs</h3>
                    <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                      {turno.estado || 'DISPONIBLE'}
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
        )}
      </div>
    </div>
  );
};

export default PerfilPaciente;
