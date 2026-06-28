// client/src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './features/layout/Layout.jsx';
import './App.css';
import Home from './features/home/Home.jsx';
import TableroTurnos from './features/turnos/TableroTurnos.jsx';
import Wizard from './features/wizard/Wizard.jsx';
import PerfilPaciente from './features/paciente/PerfilPaciente.jsx';
import MisTurnos from './features/misTurnos/MisTurnos.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="turnos" element={<TableroTurnos />} />
          <Route path="reservar" element={<Wizard />} />
          <Route path="pacientes" element={<PerfilPaciente />} />
          <Route path="mis-turnos" element={<MisTurnos />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;