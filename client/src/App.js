// client/src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './features/layout/Layout.jsx';
import './App.css';
import Home from './features/home/Home.jsx';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {}
        <Route path="/" element={<Layout />}>
          {}
          <Route index element={<Home />} />
          <Route path="turnos" element={<div style={{ padding: '2rem' }}><h2>📅 Acá va a estar el Tablero de Turnos</h2></div>} />
          <Route path="pacientes" element={<div style={{ padding: '2rem' }}><h2>👤 Acá va a estar el Perfil del Paciente</h2></div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;