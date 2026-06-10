// client/src/features/home/Home.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* HERO SECTION CON FONDO PREMIUM */}
      <section className="hero-section">
        <div className="hero-overlay"></div> {/* Capa para el degradado azul oscuro */}
        <div className="hero-content">
          <h2 className="hero-title">Tu salud, en manos de profesionales</h2>
          <p className="hero-subtitle">
            Cuidamos tu Salud con Excelencia y Calidad
          </p>
          <button className="hero-cta-button" onClick={() => navigate('/turnos')}>
            Reservar Turno Online 🚀
          </button>
        </div>
      </section>

      {/* SECCIÓN DE CARACTERÍSTICAS (Mantiene el fondo blanco limpio abajo) */}
      <section className="features-section">
        <h3 className="section-title">¿Por qué elegir Sweet Medical?</h3>
        <div className="features-grid">
          <div className="feature-card">
            <span className="feature-icon">⚡</span>
            <h4>Gestión 100% Online</h4>
            <p>Olvidate de las esperas al teléfono. Reservá, modificá o cancelá tus turnos en segundos.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📑</span>
            <h4>Historial Centralizado</h4>
            <p>Accedé de forma segura al registro de tus turnos programados con total transparencia.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🛡️</span>
            <h4>Cobertura Integrada</h4>
            <p>Calculamos automáticamente los porcentajes de copago según tu obra social.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;