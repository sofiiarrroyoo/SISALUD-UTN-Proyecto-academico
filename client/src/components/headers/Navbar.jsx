import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="site-navbar">
      {/*<ul className="navbar-links">
        <li>
          <Link to="/" className="nav-item">Inicio</Link>
        </li>
        <li>
          <Link to="/turnos" className="nav-item">Reservar Turno</Link>
        </li>
        <li>
          <Link to="/pacientes" className="nav-item">Mi Perfil</Link>
        </li>
      </ul>*/}
      <ul className="navbar-links">
        <li>
          <Link to="/" className="nav-item">Inicio</Link>
        </li>
        <li>
          {/*apunta al Wizard */}
          <Link to="/reservar" className="nav-item">Reservar Turno</Link>
        </li>
        <li>
          <Link to="/mis-turnos" className="nav-item">Mis Turnos</Link>
        </li>
        <li>
          <Link to="/pacientes" className="nav-item">Mi Perfil</Link>
        </li>
      </ul>
    </nav>
  );
};

export default Navbar;