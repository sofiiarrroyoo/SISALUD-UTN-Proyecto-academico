// client/src/features/home/Home.jsx
import React, { useState } from 'react'; 
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  // 📝 Array de historias con las extensiones de tus imágenes reales
  const historias = [
    {
      id: 1,
      tagline: "Historias de nuestros pacientes",
      quote: '"El trato cálido y el profesionalismo de Sweet Medical marcaron la diferencia en mi recuperación"',
      author: "Bárbara",
      info: "paciente recuperada de alta médica",
      image: "/img/h1111.jpg"
    },
    {
      id: 2,
      tagline: "Experiencias Sweet Medical",
      quote: '"Pude coordinar mis turnos de kinesiología en segundos. La gestión online es súper transparente y ágil"',
      author: "Mateo",
      info: "paciente del servicio de traumatología",
      image: "/img/h2222.webp" 
    },
    {
      id: 3,
      tagline: "Testimonios que nos inspiran",
      quote: '"Excelente atención del cuerpo médico. El cálculo automático del copago me ahorró muchísimos trámites administrativos"',
      author: "Elena",
      info: "asociada a plan premium",
      image: "/img/h3333.avif" 
    }
  ];

  const [indiceActual, setIndiceActual] = useState(0);

  const historiaAnterior = () => {
    setIndiceActual((prev) => (prev === 0 ? historias.length - 1 : prev - 1));
  };

  const historiaSiguiente = () => {
    setIndiceActual((prev) => (prev === historias.length - 1 ? 0 : prev + 1));
  };

  const historiaActiva = historias[indiceActual];

  return (
    <div className="home-container">

      
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h2 className="hero-title">Tu salud, en manos de profesionales</h2>
          <p className="hero-subtitle">Cuidamos tu Salud con Excelencia y Calidad</p>
          <button className="hero-cta-button" onClick={() => navigate('/reservar')}>
            Reservar Turno Online 🚀
          </button>
        </div>
      </section>

      {/*  TARJETAS DE CARACTERÍSTICAS */}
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

      {/* CARRUSEL DE HISTORIAS INTERACTIVO */}
      <section className="testimonials-section">
        <div className="carousel-wrapper">
          
          {/* Botón Flecha Izquierda */}
          <button className="carousel-arrow arrow-left" onClick={historiaAnterior} aria-label="Anterior">
            ‹
          </button>

          <div className="testimonial-card">
            <div className="testimonial-image-area">
              <img 
                src={historiaActiva.image} 
                alt={`Paciente ${historiaActiva.author}`} 
                className="testimonial-img" 
              />
            </div>
            
            <div className="testimonial-content-area">
              <span className="testimonial-quote-icon">“</span>
              <span className="testimonial-tagline">{historiaActiva.tagline}</span>
              
              <p className="testimonial-quote-text">
                {historiaActiva.quote}
              </p>
              
              <p className="testimonial-author">
                <strong>{historiaActiva.author}</strong>: {historiaActiva.info}
              </p>
              
              <button className="testimonial-btn" onClick={() => navigate('/turnos')}>
                Ver Especialidades
              </button>
            </div>
          </div>

          {/* Botón Flecha Derecha */}
          <button className="carousel-arrow arrow-right" onClick={historiaSiguiente} aria-label="Siguiente">
            ›
          </button>
          
        </div>
      </section>
      
    </div>
  );
};

export default Home;