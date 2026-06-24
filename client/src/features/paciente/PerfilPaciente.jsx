import React, { useState, useEffect } from 'react';
import './PerfilPaciente.css';

const PACIENTE_ID = 1;

const MESES = {
  enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
  julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11,
};

const parsearFecha = (fechaStr) => {
  const partes = fechaStr?.split(' de ');
  if (!partes || partes.length !== 3) return null;
  const dia = parseInt(partes[0]);
  const mes = MESES[partes[1].toLowerCase()];
  const anio = parseInt(partes[2]);
  if (isNaN(dia) || mes === undefined || isNaN(anio)) return null;
  return new Date(anio, mes, dia);
};

const PerfilPaciente = () => {
  const [paciente, setPaciente] = useState(null);
  const [turnos, setTurnos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    try {
      setCargando(true);

      const resPaciente = await fetch(`http://localhost:3000/pacientes/${PACIENTE_ID}`);
      if (!resPaciente.ok) throw new Error('Error al obtener los datos del paciente');
      const dataPaciente = await resPaciente.json();
      setPaciente(dataPaciente);

      const resTurnos = await fetch(`http://localhost:3000/pacientes/${PACIENTE_ID}/turnos`);
      if (!resTurnos.ok) throw new Error('Error al obtener los turnos del paciente');
      const dataTurnos = await resTurnos.json();
      const hoy = new Date();
      hoy.setHours(0, 0, 0, 0);
      setTurnos((dataTurnos || []).filter(t => {
        const fecha = parsearFecha(t.fecha);
        return fecha && fecha < hoy;
      }));

      setCargando(false);
    } catch (err) {
      setError(err.message);
      setCargando(false);
    }
  };
  useEffect(() => {
    cargarDatos();
  }, []);

  if (cargando) return <div className="mensaje-cargando">Cargando perfil...</div>;
  if (error) return <div className="mensaje-error">Error: {error}</div>;
  if (!paciente) return <div className="mensaje-error">Error: No se encontró el paciente</div>;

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
              <p className="perfil-texto-secundario">El plan no tiene coberturas registradas.</p>
            )}
          </>
        ) : (
          <p className="perfil-texto-secundario">No hay información de plan disponible.</p>
        )}
      </div>

      <div className="perfil-seccion">
        <h3 className="perfil-seccion-titulo">Turnos previos</h3>
        {turnos.length === 0 ? (
          <div className="mensaje-vacio">No hay turnos registrados.</div>
        ) : (
          <div className="turnos-grid">
            {turnos.map((turno) => {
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
                    <p><strong>Servicio:</strong> {turno.especialidad || 'No especificado'}</p>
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
