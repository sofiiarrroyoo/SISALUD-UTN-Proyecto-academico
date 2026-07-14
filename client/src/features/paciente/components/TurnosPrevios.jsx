import React, { useState } from 'react';
import Paginacion from '../../../components/Paginacion.jsx';

const TURNOS_POR_PAGINA = 9;

const MESES = {
  enero: 0, febrero: 1, marzo: 2, abril: 3, mayo: 4, junio: 5,
  julio: 6, agosto: 7, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11,
};

const parsearFecha = (fechaStr) => {
  const partes = fechaStr?.split(' de ');
  if (!partes || partes.length !== 3) return null;
  const dia = parseInt(partes[0]);
  const mes = MESES[partes[1].toLowerCase()];
  const anio = parseInt(partes[2]);
  if (isNaN(dia) || mes === undefined || isNaN(anio)) return null;
  return new Date(anio, mes, dia);
};

const TurnosPrevios = ({ turnos }) => {
  const [paginaTurnos, setPaginaTurnos] = useState(0);

  if (turnos.length === 0) {
    return (
      <div className="perfil-seccion">
        <h3 className="perfil-seccion-titulo">Turnos previos</h3>
        <div className="mensaje-vacio">No hay turnos registrados.</div>
      </div>
    );
  }

  const turnosOrdenados = [...turnos].sort((a, b) => {
    const fa = parsearFecha(a.fecha);
    const fb = parsearFecha(b.fecha);
    if (!fa || !fb) return 0;
    return fb - fa;
  });

  const totalPaginas = Math.ceil(turnosOrdenados.length / TURNOS_POR_PAGINA);
  const turnosPagina = turnosOrdenados.slice(
    paginaTurnos * TURNOS_POR_PAGINA,
    (paginaTurnos + 1) * TURNOS_POR_PAGINA
  );

  return (
    <div className="perfil-seccion">
      <h3 className="perfil-seccion-titulo">Turnos previos</h3>
      <div className="turnos-grid">
        {turnosPagina.map((turno) => (
          <div key={turno.id} className="turno-card">
            <div className="turno-header">
              <h3 className="turno-fecha-hora">{turno.fecha} - {turno.hora} hs</h3>
              <span className={`turno-estado ${turno.estado ? turno.estado.toLowerCase() : ''}`}>
                {turno.estado || 'DISPONIBLE'}
              </span>
            </div>
            <div className="turno-body">
              <p><strong>Médico:</strong> {turno.medico ? `${turno.medico.nombre} ${turno.medico.apellido}` : 'No asignado'}</p>
              <p><strong>Servicio:</strong> {turno.especialidad || 'No especificado'}</p>
              <p><strong>Sede:</strong> {turno.sede}</p>
            </div>
            {turno.costoFinal !== undefined && (
              <div className="turno-costo">Costo Final: ${turno.costoFinal}</div>
            )}
          </div>
        ))}
      </div>

      <Paginacion
        pagina={paginaTurnos + 1}
        totalPaginas={totalPaginas}
        onPaginaChange={(nuevaPagina) => setPaginaTurnos(nuevaPagina - 1)}
        claseContenedor="turnos-paginacion"
        claseBoton="paginacion-btn"
        textoAnterior="←"
        textoSiguiente="→"
      />
    </div>
  );
};

export default TurnosPrevios;
