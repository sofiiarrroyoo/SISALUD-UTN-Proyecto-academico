import React, { useState } from 'react'; 
import { useNavigate } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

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
      quote: '"Excelente atención del cuerpo médico. El cálculo automático del copago me ahorró muchísimos trámites administratvos"',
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

      <section className="testimonials-section">
        <div className="carousel-wrapper">
          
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

          <button className="carousel-arrow arrow-right" onClick={historiaSiguiente} aria-label="Siguiente">
            ›
          </button>
          
        </div>
      </section>
    </div>
  );
};

export default Home;