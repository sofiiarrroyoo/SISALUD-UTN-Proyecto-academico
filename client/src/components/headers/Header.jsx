import React from 'react';
import './Header.css';

const Header = ({ username }) => {
  return (
    <header className="site-header">
      <div className="header-brand">
        {/* 🚀 Chau emoji, hola logo real integrado */}
        <img 
          src={`${process.env.PUBLIC_URL}/img/logox.png`} 
          alt="Sweet Medical Logo" 
          className="brand-logo-img" 
        />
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