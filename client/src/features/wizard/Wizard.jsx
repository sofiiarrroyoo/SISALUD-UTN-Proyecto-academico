import React, { useState } from 'react';
import './Wizard.css';
import StepTipo from './steps/Tipo/StepTipo.jsx';
import StepBusquedaMedico from './steps/Busqueda/StepBusquedaMedico.jsx';
import StepBusquedaEspecialidad from './steps/Busqueda/StepBusquedaEspecialidad.jsx';
import StepCalendario from './steps/Calendario/StepCalendario.jsx';
import StepTurnos from './steps/Turno/StepTurnos.jsx';


//paso de búsqueda según el tipo
const BUSQUEDA_POR_TIPO = {
  medico: StepBusquedaMedico,
  servicio: StepBusquedaEspecialidad,
};

const PASOS = ['Tipo de búsqueda', 'Búsqueda', 'Fecha', 'Turno'];

function Wizard() {
  const [pasoActual, setPasoActual] = useState(0);
  const [seleccion, setSeleccion] = useState({
    tipo: null,       // 'medico' o 'servicio'
    medico: null,
    servicio: null,
    fecha: null,
    turno: null
  });

  const avanzar = (datos) => {
    setSeleccion(prev => ({ ...prev, ...datos }));
    setPasoActual(prev => prev + 1);
  };

  const retroceder = () => {
    setPasoActual(prev => prev - 1);
  };

  const reiniciar = () => {
    setPasoActual(0);
    setSeleccion({ tipo: null, medico: null, servicio: null, fecha: null, turno: null });
  };

  const renderPaso = () => {
    switch (pasoActual) {
      case 0: return <StepTipo onAvanzar={avanzar} />;
      case 1: {
        const PasoBusqueda = BUSQUEDA_POR_TIPO[seleccion.tipo];
        return <PasoBusqueda onAvanzar={avanzar} onRetroceder={retroceder} />;
      }
      case 2: return <StepCalendario seleccion={seleccion} onAvanzar={avanzar} onRetroceder={retroceder} />;
      case 3: return <StepTurnos seleccion={seleccion} onRetroceder={retroceder} onReiniciar={reiniciar} />;
      default: return null;
    }
  };

  return (
    <div className="wizard-container">
      <div className="wizard-progress">
        {PASOS.map((nombre, index) => (
          <div key={index} className={`wizard-step ${index === pasoActual ? 'activo' : ''} ${index < pasoActual ? 'completado' : ''}`}>
            <div className="wizard-step-circulo">{index < pasoActual ? '✓' : index + 1}</div>
            <span className="wizard-step-nombre">{nombre}</span>
          </div>
        ))}
        <div className="wizard-progress-linea">
          <div className="wizard-progress-fill" style={{ width: `${(pasoActual / (PASOS.length - 1)) * 100}%` }} />
        </div>
      </div>

      <div className="wizard-contenido">
        {renderPaso()}
      </div>
    </div>
  );
}

export default Wizard;