import React, { useState, useEffect } from 'react';
import './PerfilPaciente.css';
import TurnosPrevios from './components/TurnosPrevios.jsx';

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

      const resPaciente = await fetch(`${process.env.REACT_APP_API_URL}/pacientes/${PACIENTE_ID}`);
      if (!resPaciente.ok) throw new Error('Error al obtener los datos del paciente');
      const dataPaciente = await resPaciente.json();
      setPaciente(dataPaciente);

      const resTurnos = await fetch(`${process.env.REACT_APP_API_URL}/pacientes/${PACIENTE_ID}/turnos`);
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

  if (cargando) {
    return (
      <div className="perfil-container">
        <h2 className="tablero-titulo">👤 Mi Perfil</h2>
        
        <div className="perfil-seccion" style={{ opacity: 0.8 }}>
          <div className="skeleton-text medium" style={{ height: '20px', marginBottom: '1.5rem' }}></div>
          <div className="skeleton-text long"></div>
          <div className="skeleton-text long"></div>
          <div className="skeleton-text short"></div>
        </div>

        <div className="perfil-seccion" style={{ opacity: 0.8 }}>
          <div className="skeleton-text medium" style={{ height: '20px', marginBottom: '1.5rem' }}></div>
          <div className="skeleton-text long"></div>
          <div className="skeleton-text short"></div>
        </div>

        <div className="perfil-seccion" style={{ opacity: 0.8 }}>
          <div className="skeleton-text medium" style={{ height: '20px', marginBottom: '1.5rem' }}></div>
          <div className="turnos-grid">
            {[1, 2, 3].map(i => (
              <div key={i} className="turno-card" style={{ border: '1px solid #e1e8ed', boxShadow: 'none' }}>
                <div className="skeleton-text medium"></div>
                <div className="skeleton-text long"></div>
                <div className="skeleton-text short"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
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

      <TurnosPrevios turnos={turnos} />
    </div>
  );
};

export default PerfilPaciente;
