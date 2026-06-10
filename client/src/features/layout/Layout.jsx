// client/src/features/layout/Layout.jsx
import React from 'react';
import { Outlet } from "react-router-dom";
import Header from "../../components/headers/Header.jsx";
import Navbar from "../../components/headers/Navbar.jsx";

const Layout = () => {
  return (
    <>
      {/* El Header con el saludo institucional */}
      <Header username="Paciente de Sweet Medical" />
      
      {/* El Navbar con los botones de Inicio, Turnos, Perfil */}
      <Navbar />
      
      {/* El comodín donde React Router va a meter la Home */}
      <Outlet />
    </>
  );
};

export default Layout;