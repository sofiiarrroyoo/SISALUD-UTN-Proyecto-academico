// client/src/features/layout/Layout.jsx
import React from 'react';
import { Outlet } from "react-router-dom";
import Header from "../../components/headers/Header.jsx";
import Navbar from "../../components/headers/Navbar.jsx";
import Footer from "../../components/footers/Footer.jsx"; // 🚀 1. Importamos el Footer

const Layout = () => {
  return (
    <>
      {/* El Header con el saludo institucional */}
      <Header username="Paciente de Sweet Medical" />
      
      {/* El Navbar con los botones de Inicio, Turnos, Perfil */}
      <Navbar />
      
      {/* El comodín donde React Router va a meter la Home */}
      <Outlet />

      <Footer /> {/* 🚀 2. Lo estampamos abajo de todo */}
    </>
  );
};

export default Layout;