// client/src/components/footers/Footer.jsx
import React from 'react';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="site-footer">
      
      {/* Logo y Redes Sociales */}
      <div className="footer-top-bar">
        <div className="footer-logo-area">
          <img 
            src={`${process.env.PUBLIC_URL}/img/logox.png`}
            alt="Sweet Medical Logo" 
            className="footer-logo-img" 
          />
          <span className="footer-logo-title">Sweet Medical</span>
        </div>
        
        {/* Iconos de contacto/redes */}
        <div className="footer-social-icons">
          <a href="https://instagram.com" target="_blank" rel="noreferrer" className="social-icon-link" title="Instagram">
            <div className="icon-wrapper">
              <img src="/img/igg.png" alt="Instagram" className="social-icon-img" />
            </div>
          </a>
          
          <a href="https://facebook.com" target="_blank" rel="noreferrer" className="social-icon-link" title="Facebook">
            <div className="icon-wrapper">
              <img src="/img/fcb.png" alt="Facebook" className="social-icon-img" />
            </div>
          </a>
          
          <a href="mailto:contacto@sweetmedical.com.ar" className="social-icon-link" title="Mail">
            <div className="icon-wrapper">
              <img src="/img/mail.png" alt="Correo" className="social-icon-img" />
            </div>
          </a>
          
          <a href="tel:08103337933" className="social-icon-link" title="Teléfono">
            <div className="icon-wrapper">
              <img src="/img/telefono.png" alt="Teléfono" className="social-icon-img" />
            </div>
          </a>
        </div>
      </div>

      <hr className="footer-divider" />

      {/* Columnas de Información estilo Hospital Alemán */}
      <div className="footer-columns-grid">
        
        {/* Sedes */}
        <div className="footer-nav-column">
          <h5>Nuestras Sedes</h5>
          <ul>
            <li>📍 Sede Central: Av. Santa Fe 2500, CABA</li>
            <li>📍 Sede Belgrano: Cabildo 1800, CABA</li>
            <li>📍 Sede Palermo: Coronel Díaz 2200, CABA</li>
            <li>📍 Sede San Isidro: Av. Centenario 400, Buenos Aires</li>
          </ul>
        </div>

        {/* Atención al Paciente */}
        <div className="footer-nav-column">
          <h5>Atención al Paciente</h5>
          <ul>
            <li>Solicitar Turno Online</li>
            <li>Cartilla Médica</li>
            <li>Planes y Coberturas</li>
            <li>Urgencias y Emergencias</li>
            <li>Preguntas Frecuentes</li>
          </ul>
        </div>

        {/* Información Útil */}
        <div className="footer-nav-column">
          <h5>Planes Médicos</h5>
          <ul>
            <li>Plan Sweet Clásico</li>
            <li>Plan Sweet Premium</li>
            <li>Canal Empresas</li>
            <li>Asesor comercial</li>
          </ul>
        </div>

        {/* Institucional */}
        <div className="footer-nav-column">
          <h5>Institucional</h5>
          <ul>
            <li>Acerca de Nosotros</li>
            <li>Cuerpo Médico</li>
            <li>Docencia e Investigación</li>
            <li>Trabajá con Nosotros</li>
          </ul>
        </div>

      </div>

      {/* SECCIÓN INFERIOR: Copyright */}
      <div className="footer-bottom-bar">
        <p>&copy; {new Date().getFullYear()} Sweet Medical. Todos los derechos reservados. Planificación y Diseño de Sistemas.</p>
      </div>
    </footer>
  );
};

export default Footer;