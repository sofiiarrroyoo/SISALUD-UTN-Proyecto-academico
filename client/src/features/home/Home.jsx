import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {}
      <section className="hero-section">
        <div className="hero-content">
          <h2 className="hero-title">Tu salud, en manos de profesionales</h2>
          <p className="hero-subtitle">
            Gestioná tus turnos médicos de forma rápida, transparente y con la cobertura que te corresponde. 
            Conectamos a los mejores especialistas con tu bienestar.
          </p>
          <button className="hero-cta-button" onClick={() => navigate('/turnos')}>
            Reservar Turno Online 🚀
          </button>
        </div>
      </section>

      {}
      <section className="features-section">
        <h3 className="section-title">¿Por qué elegir Sweet Medical?</h3>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">⚡</span>
            <h4>Gestión 100% Online</h4>
            <p>Olvidate de las esperas al teléfono. Reservá, modificá o cancelá tus turnos desde cualquier dispositivo en segundos.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📑</span>
            <h4>Historial Centralizado</h4>
            <p>Accedé de forma segura al registro de tus turnos programados y asistidos con total transparencia.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🛡️</span>
            <h4>Cobertura Integrada</h4>
            <p>Calculamos de manera automática los porcentajes de copago según tu obra social y plan de salud.</p>
          </div>
        </div>
      </section>

      {}
      <section className="info-section">
        <div className="info-box">
          <h3>Atención Médica de Primer Nivel</h3>
          <p>
            Contamos con sedes modernas equipadas con la última tecnología y un staff de profesionales 
            altamente calificados en Cardiología, Pediatría, Odontología y más de 20 especialidades médicas.
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;