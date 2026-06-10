import React from 'react';
import './Header.css';

const Header = ({ username }) => {
  return (
    <header className="site-header">
      <div className="header-brand">
        <span className="brand-icon">🏥</span>
        <h1 className="brand-title">Sweet Medical</h1>
      </div>
      <div className="header-user">
        <span className="user-welcome">Bienvenido/a,</span>
        <strong className="user-name">{username || 'Paciente'}</strong>
      </div>
    </header>
  );
};

export default Header;