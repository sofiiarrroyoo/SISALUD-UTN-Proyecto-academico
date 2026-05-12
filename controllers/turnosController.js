
import { TurnosRepository } from "../repositories/TurnosRepository.js";
import { TurnoInexistente, TurnoInvalido } from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";

import { PacientesRepository } from "../repositories/pacientesRepository.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";
import { Estado } from "../domain/EstadoTurno.js";

import { medicoPrueba } from "../repositories/medicosRepository.js";
import { PacienteInexistente } from "../excepciones/excepcionesPacientes.js";
import { MedicoInexistente } from "../excepciones/excepcionesMedicos.js";

import { NotificacionesRepository } from "../repositories/notificacionesRepository.js";
import { Notificacion } from "../domain/Notificacion.js";

const aTurnoRest = (datosDelTurno) => {
  return {
    id: datosDelTurno.id,
    fecha: datosDelTurno.fecha,
    hora: datosDelTurno.hora,
    especialidad: datosDelTurno.especialidad,
    estado: datosDelTurno.estadoActual,
    paciente: datosDelTurno.paciente ? datosDelTurno.paciente.id : null,
  }
};

const deTurnoRest = (turnoRest) => {
  return {
    fecha: turnoRest.fecha,
    hora: turnoRest.hora,
    monto: turnoRest.monto,
    especialidad: turnoRest.especialidad,
  }
};

//unifico con una funcion que recibe los metodos relevante segun medico/paciente para evitar repeticion de codigo
const procesarCancelacion = (res, turnoId, obtenerActor, validarPertenencia, mensajeCancelacion, ClaseErrorActor, notificarContraparte) => {
  try {
    const actor = obtenerActor(); 
    const turno = TurnosRepository.obtenerTurnoPorId(turnoId);

    if (turno.estadoActual !== Estado.RESERVADO || !validarPertenencia(turno, actor)) {
      console.log("estadoActual:" + turno.estadoActual);
      throw new TurnoInvalido("El turno no se encuentra reservado o no pertenece a este usuario");
    }

    turno.cambiarEstado(Estado.CANCELADO, actor, mensajeCancelacion);

    if (notificarContraparte) {
      notificarContraparte(turno, actor);
    }

    return res.status(200).json({ mensaje: 'Turno cancelado exitosamente' });

    } catch (error) {
        if (error instanceof TurnoInexistente) {
            return res.status(404).json({ error: error.message });
        } else if (error instanceof TurnoInvalido) {
            return res.status(400).json({ error: error.message });
        } else if (error instanceof ClaseErrorActor) {  //aca atrapa el pacienteInexistente o medicoInexistente segun quien lo haya llamdo
            return res.status(400).json({ error: error.message });
        } else {
            console.error(error);
            return res.status(500).json({ error: "Error interno del servidor" });
        }
    }
};

const procesarModificacion = (res, turnoId, nuevaFecha, obtenerActor, validarPertenencia, mensaje, ClaseErrorActor) => {
  try {
    const actor = obtenerActor(); 
    const turno = TurnosRepository.obtenerTurnoPorId(turnoId);

    if (turno.estadoActual !== Estado.RESERVADO || !validarPertenencia(turno, actor)) {
      console.log("estadoActual:" + turno.estadoActual);
      throw new TurnoInvalido("El turno no se encuentra reservado o no pertenece a este usuario");
    }

    turno.posibleFecha = nuevaFecha

    return res.status(200).json({ mensaje: 'Solicitud de cambio de turno enviada exitosamente' });

    } catch (error) {
        if (error instanceof TurnoInexistente) {
            return res.status(404).json({ error: error.message });
        } else if (error instanceof TurnoInvalido) {
            return res.status(400).json({ error: error.message });
        } else if (error instanceof ClaseErrorActor) {  //aca atrapa el pacienteInexistente o medicoInexistente segun quien lo haya llamdo
            return res.status(400).json({ error: error.message });
        } else {
            console.error(error);
            return res.status(500).json({ error: "Error interno del servidor" });
        }
    }
};

const aceptarModificacion = (res, turnoId, obtenerActor, validarPertenencia, mensajeCancelacion, ClaseErrorActor) => {
  try {
    const actor = obtenerActor(); 
    const turno = TurnosRepository.obtenerTurnoPorId(turnoId);

    if (turno.estadoActual !== Estado.RESERVADO || !validarPertenencia(turno, actor)) {
      console.log("estadoActual:" + turno.estadoActual);
      throw new TurnoInvalido("El turno no se encuentra reservado o no pertenece a este usuario");
    }

    turno.fecha = turno.posibleFecha

    return res.status(200).json({ mensaje: 'Solicitud de cambio de turno aceptada exitosamente' });

    } catch (error) {
        if (error instanceof TurnoInexistente) {
            return res.status(404).json({ error: error.message });
        } else if (error instanceof TurnoInvalido) {
            return res.status(400).json({ error: error.message });
        } else if (error instanceof ClaseErrorActor) {  //aca atrapa el pacienteInexistente o medicoInexistente segun quien lo haya llamdo
            return res.status(400).json({ error: error.message });
        } else {
            console.error(error);
            return res.status(500).json({ error: "Error interno del servidor" });
        }
    }
};

const aTurnoRestConCobertura = (turno, paciente) => {
    const base = {
        id: turno.id,
        fecha: turno.fecha,
        hora: turno.hora,
        especialidad: turno.especialidad,
        practica: turno.practica,
        sede: turno.sede,
        medico: turno.medico ? { id: turno.medico.id, nombre: turno.medico.nombre, apellido: turno.medico.apellido } : null,
        estado: turno.estadoActual,  // siempre DISPONIBLE en búsqueda
        costo: turno.monto
    }

    if (paciente?.plan) {
      const { estado, costo, descuento, costoTotal } = paciente.plan.calcularCosto(turno.monto, turno.especialidad)
      base.coberturaEstado = estado
      base.costo = costo
      base.descuento = `${descuento}%`
      base.costoTotal = costoTotal
    } else {
      // Si no hay paciente, el costo total es el monto base y no hay descuento
      base.coberturaEstado = "SIN_CONSULTAR" 
      base.descuento = "0%"
      base.costoTotal = turno.monto
    }

    return base
};

export const TurnosController = {
  
  //TO DO: hacer periodico esto
  crearTurno(req, res){
    try{
      const turno = TurnosRepository.agregarTurno(new Turno(deTurnoRest(req.body)))
      //TO DO: asignar segun agendas y esas cosas, ahora lo hardcodeo
      medicoPrueba.agregarTurno(turno)
      res.status(201).json(aTurnoRest(turno))
    } catch(error){
      console.error(error)
      if(error instanceof TurnoInvalido){
        res.status(400).json({
          error: error.message,
        })
      }
    }
  },
  generarTurnos(req, res) {
    try {
        const medicoId = parseInt(req.params.medicoId)
        const medico = MedicosRepository.obtenerMedicoPorId(medicoId)
        const servicioId = req.body.servicioId

        const disponibilidades = medico.obtenerDisponibilidades()
        const servicios = medico.obtenerServicios()

        if (disponibilidades.length === 0) {
            return res.status(400).json({ error: "El médico no tiene disponibilidades cargadas" })
        }

        if (servicios.length === 0) {
            return res.status(400).json({ error: "El médico no tiene servicios cargados" })
        }

        const servicio = servicioId
            ? medico.obtenerServicioPorId(servicioId)
            : servicios[0]

        const duracionMins = servicio.duracionEnMins ?? 30
        const turnosGenerados = []

        for (const disponibilidad of disponibilidades) {
            const [horaInicioH, horaInicioM] = disponibilidad.horaInicio.split(":").map(Number)
            const [horaFinH, horaFinM] = disponibilidad.horaFin.split(":").map(Number)

            let minutosActuales = horaInicioH * 60 + horaInicioM
            const minutosFin = horaFinH * 60 + horaFinM

            while (minutosActuales + duracionMins <= minutosFin) {
                const horas = Math.floor(minutosActuales / 60).toString().padStart(2, "0")
                const minutos = (minutosActuales % 60).toString().padStart(2, "0")
                const hora = `${horas}:${minutos}`

                const turno = new Turno({
                    fecha: disponibilidad.dia,
                    hora: hora,
                    monto: servicio.costoServicio ?? 0,
                    especialidad: servicio.nombre,
                    medico: medico
                })

                const turnoGuardado = TurnosRepository.agregarTurno(turno)
                medico.agregarTurno(turnoGuardado)
                turnosGenerados.push(turnoGuardado)

                minutosActuales += duracionMins
            }
        }

        return res.status(201).json({
            mensaje: `Se generaron ${turnosGenerados.length} turnos`,
            turnos: turnosGenerados.map(aTurnoRest)
        })

    } catch (error) {
        if (error instanceof MedicoInexistente) {
            return res.status(404).json({ error: error.message })
        }
        if (error instanceof ServicioInexistente) {
            return res.status(404).json({ error: error.message })
        }
        console.error(error)
        return res.status(500).json({ error: "Error interno del servidor" })
    }
  },
  /*
  generarTurnos(req, res) {
    try {
        const medicoId = parseInt(req.params.medicoId)
        const medico = MedicosRepository.obtenerMedicoPorId(medicoId)

        const disponibilidades = medico.obtenerDisponibilidades()
        const servicios = medico.obtenerServicios()

        if (disponibilidades.length === 0) {
            return res.status(400).json({ error: "El médico no tiene disponibilidades cargadas" })
        }

        if (servicios.length === 0) {
            return res.status(400).json({ error: "El médico no tiene servicios cargados" })
        }

        const duracionMins = servicios[0].duracionEnMins ?? 30
        const turnosGenerados = []

        for (const disponibilidad of disponibilidades) {
            const [horaInicioH, horaInicioM] = disponibilidad.horaInicio.split(":").map(Number)
            const [horaFinH, horaFinM] = disponibilidad.horaFin.split(":").map(Number)

            let minutosActuales = horaInicioH * 60 + horaInicioM
            const minutosFin = horaFinH * 60 + horaFinM

            while (minutosActuales + duracionMins <= minutosFin) {
                const horas = Math.floor(minutosActuales / 60).toString().padStart(2, "0")
                const minutos = (minutosActuales % 60).toString().padStart(2, "0")
                const hora = `${horas}:${minutos}`

                const turno = new Turno({
                    fecha: disponibilidad.dia,
                    hora: hora,
                    monto: servicios[0].costoConsulta ?? 0,
                    especialidad: servicios[0].nombre,
                    medico: medico
                })

                const turnoGuardado = TurnosRepository.agregarTurno(turno)
                medico.agregarTurno(turnoGuardado)
                turnosGenerados.push(turnoGuardado)

                minutosActuales += duracionMins
            }
        }

        return res.status(201).json({
            mensaje: `Se generaron ${turnosGenerados.length} turnos`,
            turnos: turnosGenerados.map(aTurnoRest)
        })

    } catch (error) {
        if (error instanceof MedicoInexistente) {
            return res.status(404).json({ error: error.message })
        }
        console.error(error)
        return res.status(500).json({ error: "Error interno del servidor" })
    }
  },*/


  verTurnos(req, res) {
    res.status(200).json(TurnosRepository.listar().map(aTurnoRest))
  },

  verTurno(req, res) {
    try{
      res.status(200).json(aTurnoRest(TurnosRepository.obtenerTurnoPorId(parseInt(req.params.turnoId))))
    } catch (error) {
      if(error instanceof TurnoInexistente){
        res.status(404).json({
          error: error.message,
        })
      }
    }
  },

  reservarTurno(req, res) {
    try {
      const turnoId = parseInt(req.params.turnoId);
      const pacienteId = parseInt(req.params.pacienteId); 

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      const paciente = PacientesRepository.obtenerPacientePorId(pacienteId);

      if (turno.estadoActual !== Estado.DISPONIBLE) {
        console.log("estadoActual:" + turno.estadoActual)
        throw new TurnoInvalido("El turno ya no se encuentra disponible para reserva.");
      }

      turno.reservar(paciente)
      turno.cambiarEstado(Estado.RESERVADO, paciente, "Reserva realizada por el paciente");

      const medico = MedicosRepository.buscarMedicoPorIdTurno(turnoId);
      if (medico) {
        const mensaje = `El paciente ${paciente.nombre} ha reservado un turno de ${turno.especialidad} para el ${turno.fecha} a las ${turno.hora}.`;
        const nuevaNoti = new Notificacion(null, `MEDICO${medico.id}`, "Sistema", mensaje);
        NotificacionesRepository.agregarNotificacion(nuevaNoti);
      }
      
      res.status(200).json(aTurnoRest(turno));

    } catch (error) {
      if (error instanceof TurnoInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido) {
        res.status(400).json({ error: error.message });
      } else if(error instanceof PacienteInexistente){
        res.status(400).json({ error: error.message });
      } 
      else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  },

  cancelarTurnoPaciente(req, res) {
    const turnoId = parseInt(req.params.turnoId);
    const pacienteId = parseInt(req.params.pacienteId);

    procesarCancelacion(
      res,
      turnoId,
      () => PacientesRepository.obtenerPacientePorId(pacienteId),    // Como obtener al actor (medio/paciente)
      (turno) => turno.paciente.id === pacienteId,                   // Como validar que le pertenece el turno
      "Reserva cancelada por el paciente",                           // Mensaje de estado
      PacienteInexistente,                                            // Que error atrapar
      (turno, paciente) => {
        const medico = MedicosRepository.buscarMedicoPorIdTurno(turnoId);
        if (medico) {
          const mensaje = `El paciente ${paciente.nombre} canceló su turno del ${turno.fecha}.`;
          NotificacionesRepository.agregarNotificacion(new Notificacion(null,`MEDICO${medico.id}`, "Sistema", mensaje));
        }
      }
    );
  },

  cancelarTurnoMedico(req, res) {
    const turnoId = parseInt(req.params.turnoId);
    const medicoId = parseInt(req.params.medicoId);

    procesarCancelacion(
      res,
      turnoId,
      () => MedicosRepository.obtenerMedicoPorId(medicoId),         
      (turno, medico) => medico.turnos.some(turno => turno.id === turnoId), 
      "Reserva cancelada por el medico",                             
      MedicoInexistente,
      (turno, medico) => {
        if (turno.paciente) {
          const mensaje = `El médico ${medico.nombre} tuvo que cancelar su turno del ${turno.fecha}.`;
          NotificacionesRepository.agregarNotificacion(new Notificacion(null, `PACIENTE${turno.paciente.id}`, "Sistema", mensaje));
        }
      }                                             
    );
  },

  marcarComoRealizado(req, res){
    const turnoId = parseInt(req.params.turnoId);
    const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
    const medico = MedicosRepository.buscarMedicoPorIdTurno(turnoId)
    
    medico.marcarTurnoRealizado(turno)
    res.status(204).json({ mensaje: "realizado" }); //agregue el .json porque sino postman no me mostraba la respuesta 204
  },

  modificarFechaPaciente(req, res) {
    const turnoId = parseInt(req.params.turnoId);
    const pacienteId = parseInt(req.params.pacienteId);
    const nuevaFecha = req.body.nuevaFecha

    procesarModificacion(
      res,
      turnoId,
      nuevaFecha,
      () => PacientesRepository.obtenerPacientePorId(pacienteId),    // Como obtener al actor (medio/paciente)
      (turno) => turno.paciente.id === pacienteId,                   // Como validar que le pertenece el turno
      "Peticion de modificacion de fecha por el paciente",           // Mensaje de estado
      PacienteInexistente                                            // Que error atrapar
    );
  },

  modificarFechaMedico(req, res) {
    const turnoId = parseInt(req.params.turnoId);
    const medicoId = parseInt(req.params.medicoId);
    const nuevaFecha = req.body.nuevaFecha

    procesarModificacion(
      res,
      turnoId,
      nuevaFecha,
      () => MedicosRepository.obtenerMedicoPorId(medicoId),         
      (turno, medico) => medico.turnos.some(turno => turno.id === turnoId), 
      "Peticion de modificacion de fecha por el medico",                             
      MedicoInexistente                                             
    );
  },


  aceptarCambioFechaMedico(req,res){
    const turnoId = parseInt(req.params.turnoId);
    const medicoId = parseInt(req.params.medicoId);

    aceptarModificacion(
      res,
      turnoId,
      () => MedicosRepository.obtenerMedicoPorId(medicoId),         
      (turno, medico) => medico.turnos.some(turno => turno.id === turnoId), 
      "Cambio de fecha aceptado por medico",                             
      MedicoInexistente                                             
    );
  },

  aceptarCambioFechaPaciente(req,res){
    const turnoId = parseInt(req.params.turnoId);
    const pacienteId = parseInt(req.params.pacienteId);

    aceptarModificacion(
      res,
      turnoId,
      () => PacientesRepository.obtenerPacientePorId(pacienteId),   
      (turno) => turno.paciente.id === pacienteId,                  
      "Cambio de fecha aceptado por el paciente",        
      PacienteInexistente                                              
    );
  },

  consultarHistorialPaciente(req,res){
    try{
      const pacienteId = parseInt(req.params.pacienteId);
      
      const historial = TurnosRepository.consultarHistorialPaciente(pacienteId)

      return res.status(200).json(historial.map(aTurnoRest)); 
    }

    catch (error) {
      if(error instanceof PacienteInexistente){
        res.status(400).json({ error: error.message });
      } 
      else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  },

  

  buscarTurnos(req, res) {
    const {
      pacienteId,
      medicoId,
      especialidad,
      practica,
      sedeId,
      fechaDesde,
      fechaHasta,
      ordenarPor,
      orden,
      pagina = 1,
      limite = 10
    } = req.query

    const numeroPagina = parseInt(pagina)
    const limitePorPagina = parseInt(limite)

    try {
      const filtros = { medicoId, especialidad, practica, sedeId, fechaDesde, fechaHasta, ordenarPor, orden }
      Object.keys(filtros).forEach(k => filtros[k] === undefined && delete filtros[k])

      let paciente = null
      if (pacienteId) {
        paciente = PacientesRepository.obtenerPacientePorId(parseInt(pacienteId))
      }
      const resultado = TurnosRepository.obtenerPaginados(numeroPagina, limitePorPagina, filtros, paciente)

      return res.status(200).json({
        turnos: resultado.turnos.map(t => aTurnoRestConCobertura(t, paciente)),
        totalTurnos: resultado.totalTurnos
      })

    } catch (error) {
      if (error instanceof TurnoInvalido) {
        return res.status(400).json({ error: error.message })
      }
      if(error instanceof PacienteInexistente){
        res.status(400).json({ error: error.message });
      } 
      console.error(error)
      return res.status(500).json({ error: "Error interno del servidor" })
    }
  }
};