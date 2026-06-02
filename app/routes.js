export const configureRoutes = (app, {turnosController, pacientesController, disponibilidadesController, serviciosController}) => {

  // --- TURNOS ---
  app.get('/turnos', turnosController.buscarTurnos.bind(turnosController));
  app.get('/turnos/debug', turnosController.verTurnos.bind(turnosController));
  app.get('/turnos/:turnoId', turnosController.verTurno.bind(turnosController));
  //app.post('/turnos', turnosController.crearTurno.bind(turnosController));
  app.post('/turnos/:turnoId', turnosController.reservarTurno.bind(turnosController));
  app.patch('/turnos/:turnoId', turnosController.marcarComoRealizado.bind(turnosController));
  app.delete('/turnos/:turnoId', turnosController.cancelarTurno.bind(turnosController));

  // Lógica de ruteo condicional para el PUT de turnos
  app.put('/turnos/:turnoId', (req, res) => {
    if (req.body.nuevaFecha) {
      return turnosController.solicitarModificacionFecha(req, res);
    }
    if (req.body.estado === 'CONFIRMADO') {
      return turnosController.aceptarModificacionFecha(req, res);
    }
    return res.status(400).json({ error: "Petición PUT mal formada" });
  });

  // --- PACIENTES ---
  app.get('/pacientes/:pacienteId/turnos', turnosController.consultarHistorialPaciente.bind(turnosController));
  app.get('/pacientes', pacientesController.listarPacientes.bind(pacientesController));
  app.get('/pacientes/:pacienteId', pacientesController.obtenerPaciente.bind(pacientesController));
  app.post('/pacientes', pacientesController.registrarPaciente.bind(pacientesController));
  app.put('/pacientes/:pacienteId', pacientesController.modificarPaciente.bind(pacientesController));
  app.delete('/pacientes/:pacienteId', pacientesController.eliminarPaciente.bind(pacientesController));

  // --- MÉDICOS ---
  app.post('/medicos', turnosController.registrarMedico.bind(turnosController));
  app.post('/medicos/turnos', turnosController.generarTurnos.bind(turnosController));

  // Disponibilidades
  
  app.get('/medicos/:medicoId/disponibilidades', disponibilidadesController.obtenerDisponibilidades.bind(disponibilidadesController));
  app.get('/medicos/:medicoId/disponibilidades/dia/:dia', disponibilidadesController.obtenerDisponibilidadPorDia.bind(disponibilidadesController));
  app.post('/medicos/:medicoId/disponibilidades', disponibilidadesController.crearDisponibilidad.bind(disponibilidadesController));
  app.put('/medicos/:medicoId/disponibilidades/:idDisponibilidad', disponibilidadesController.actualizarDisponibilidad.bind(disponibilidadesController));
  app.delete('/medicos/:medicoId/disponibilidades/:idDisponibilidad', disponibilidadesController.eliminarDisponibilidad.bind(disponibilidadesController));

  // Servicios
  app.post('/medicos/:medicoId/servicios', serviciosController.crearServicio.bind(serviciosController));

 /* app.get('/medicos/:medicoId/servicios', serviciosController.listarServicios.bind(serviciosController));
  app.get('/medicos/:medicoId/servicios/:servicioId', serviciosController.obtenerServicio.bind(serviciosController));
  app.post('/medicos/:medicoId/servicios', serviciosController.crearServicio.bind(serviciosController));
  app.put('/medicos/:medicoId/servicios/:servicioId', serviciosController.actualizarServicio.bind(serviciosController));
  app.delete('/medicos/:medicoId/servicios/:servicioId', serviciosController.eliminarServicio.bind(serviciosController));
/*
  // --- NOTIFICACIONES ---
  app.get('/notificaciones/:idUsuario', notificacionesController.obtenerNotificaciones.bind(notificacionesController));
  app.patch('/notificaciones/:idNotificacion/leer', notificacionesController.marcarComoLeida.bind(notificacionesController));
  */
};