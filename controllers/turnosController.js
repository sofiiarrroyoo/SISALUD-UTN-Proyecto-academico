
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
    medico: datosDelTurno.medico.nombre + " " + datosDelTurno.medico.apellido,
    sede: datosDelTurno.sede,
    monto: datosDelTurno.monto
  }
};

const deTurnoRest = (turnoRest) => {
  return {
    fecha: turnoRest.fecha,
    hora: turnoRest.hora,
    monto: turnoRest.monto,
    especialidad: turnoRest.especialidad,
    sede: turnoRest.sede
  }
};

const aTurnoRestConCobertura = (turno, paciente, filtros = {}, esHistorial = false) => {
    const especialidadTurno = turno.especialidad ?? filtros.especialidad;
    const busqueda = filtros.especialidad ?? filtros.practica;

    let montoTurno = turno.monto;
    // Si el turno está disponible (monto 0), simulamos el precio entrando a los servicios del médico
    if (montoTurno === 0 && especialidadTurno && turno.medico) {
        const servicio = turno.medico.obtenerServicios().find(
            s => s.nombre === especialidadTurno
        );
        montoTurno = servicio?.costoServicio ?? 0;
    }

    // 1. Modelamos el médico de forma condicional
    let medicoMapeado = null;
    if (turno.medico) {
        // Quitamos los servicios si es el Historial o si explícitamente se filtró por una especialidad en la URL
        if (esHistorial || busqueda) {
            medicoMapeado = {
                id: turno.medico.id,
                nombre: turno.medico.nombre,
                apellido: turno.medico.apellido
            };
        } else {
            // Si es la ruta /turnos limpia, dejamos el médico con toda su lista de servicios
            medicoMapeado = {
                id: turno.medico.id,
                nombre: turno.medico.nombre,
                apellido: turno.medico.apellido,
                servicios: turno.medico.obtenerServicios()
                    .map(s => ({
                        id: s.id,
                        nombre: s.nombre,
                        costo: s.costoServicio
                    }))
            };
        }
    }

    const base = {
        id: turno.id,
        fecha: turno.fecha,
        hora: turno.hora,
        sede: turno.sede,
        medico: medicoMapeado,
        estado: turno.estado ?? turno.estadoActual ?? "DISPONIBLE"
    };

    if (busqueda || esHistorial) {
        base.especialidad = especialidadTurno;
        base.monto = montoTurno;
    } else {
    }

    if (paciente?.plan && especialidadTurno) {
        const resultadoCosto = paciente.plan.calcularCosto(montoTurno, especialidadTurno);
        base.cobertura = resultadoCosto.estado;      
        base.costoFinal = resultadoCosto.costoTotal;  
    }

    return base;
};
/*
const aTurnoRestConCobertura = (turno, paciente, filtros = {}, esHistorial = false) => {
    const especialidadTurno = turno.especialidad ?? filtros.especialidad;
    const busqueda = filtros.especialidad ?? filtros.practica;

    let montoTurno = turno.monto;
    if (montoTurno === 0 && especialidadTurno && turno.medico) {
        const servicio = turno.medico.obtenerServicios().find(
            s => s.nombre === especialidadTurno
        );
        montoTurno = servicio?.costoServicio ?? 0;
    }

    let medicoMapeado = null;
    if (turno.medico) {
        if (esHistorial) {
            medicoMapeado = {
                id: turno.medico.id,
                nombre: turno.medico.nombre,
                apellido: turno.medico.apellido
            };
        } else {
            medicoMapeado = {
                id: turno.medico.id,
                nombre: turno.medico.nombre,
                apellido: turno.medico.apellido,
                servicios: turno.medico.obtenerServicios()
                    .filter(s => !busqueda || s.nombre === busqueda)
                    .sort((a, b) => a.costoServicio - b.costoServicio)
                    .map(s => ({
                        id: s.id,
                        nombre: s.nombre,
                        costo: s.costoServicio
                    }))
            };
        }
    }

    const base = {
        id: turno.id,
        fecha: turno.fecha,
        hora: turno.hora,
        especialidad: especialidadTurno,
        sede: turno.sede,
        medico: medicoMapeado,
        estado: turno.estado ?? turno.estadoActual ?? "RESERVADO",
        monto: montoTurno
    };

    if (paciente?.plan && especialidadTurno) {
        const resultadoCosto = paciente.plan.calcularCosto(montoTurno, especialidadTurno);
        base.cobertura = resultadoCosto.estado;      
        base.costoFinal = resultadoCosto.costoTotal;  
    }

    return base;
};*/


export const TurnosController = {
  //TO DO: hacer periodico esto LISTOO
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
      const medicos = MedicosRepository.listar()
      const turnosGenerados = []

      for (const medico of medicos) {
        const disponibilidades = medico.obtenerDisponibilidades()
        const servicios = medico.obtenerServicios()

        if (disponibilidades.length === 0) {
          continue
        }

        const duracionMins = servicios[0]?.duracionEnMins ?? 30  // usa 30 mins por defecto si no hay servicio

        //const duracionMins = servicios[0].duracionEnMins ?? 30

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
              monto: 0,
              especialidad: null,  // se define al reservar
              medico: medico,
              sede: disponibilidad.sede
            })

            const turnoGuardado = TurnosRepository.agregarTurno(turno)
            medico.agregarTurno(turnoGuardado)
            turnosGenerados.push(turnoGuardado)

            minutosActuales += duracionMins
          }
        }
      }

      return res.status(201).json({
          mensaje: `Se generaron ${turnosGenerados.length} turnos`,
          turnos: turnosGenerados.map(aTurnoRest)
      })

    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error interno del servidor" })
    }
  },
  
  //mas de debug, para ver todos los turnos juntos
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
      const pacienteId = parseInt(req.body.pacienteId); 

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      const paciente = PacientesRepository.obtenerPacientePorId(pacienteId);
      const servicioId = req.body.servicioId
      if (servicioId && turno.medico) {
          const servicio = turno.medico.obtenerServicioPorId(parseInt(servicioId))
          turno.especialidad = servicio.nombre
          turno.monto = servicio.costoServicio
      }

      turno.reservar(paciente)

      const medico = turno.medico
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

  cancelarTurno(req, res) {
    try {
      const turnoId = parseInt(req.params.turnoId);
      const usuarioId = parseInt(req.body.usuarioId)
      const rol = req.body.rol; 
      const motivo = req.body.motivo; 

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      
      if (turno.estadoActual !== Estado.RESERVADO) {
        throw new TurnoInvalido("El turno no se encuentra reservado");
      }

      let actor;
      let notificacionDestino = null;
      let notificacionMensaje = "";

      if (rol === 'PACIENTE') {
        actor = PacientesRepository.obtenerPacientePorId(usuarioId);
        if (turno.paciente?.id !== usuarioId) throw new TurnoInvalido("El turno no pertenece a este paciente");
        
        const medico = turno.medico
        if (medico) {
          notificacionDestino = `MEDICO${medico.id}`;
          notificacionMensaje = `El paciente ${actor.nombre} canceló su turno del ${turno.fecha}.`;
        }
        
      } else if (rol === 'MEDICO') {
        actor = MedicosRepository.obtenerMedicoPorId(usuarioId); //no hago turno.medico porque justamente quiero validar si le pertenece
        if (!actor.turnos.some(t => t.id === turnoId)) throw new TurnoInvalido("El turno no pertenece a este médico");
        
        if (turno.paciente) {
          notificacionDestino = `PACIENTE${turno.paciente.id}`;
          notificacionMensaje = `El médico ${actor.nombre} tuvo que cancelar su turno del ${turno.fecha}.`;
        }
        
      } else {
        return res.status(400).json({ error: "Rol inválido. Debe especificar 'PACIENTE' o 'MEDICO' en el body." });
      }

      turno.cambiarEstado(Estado.CANCELADO, actor, motivo);

      if (notificacionDestino) {
        NotificacionesRepository.agregarNotificacion(
            new Notificacion(null, notificacionDestino, "Sistema", notificacionMensaje)
        );
      }

      return res.status(200).json({ mensaje: 'Turno cancelado exitosamente' });

    } catch (error) {
      if (error instanceof TurnoInexistente || error instanceof PacienteInexistente || error instanceof MedicoInexistente) {
        return res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido) {
        return res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        return res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  },

  marcarComoRealizado(req, res){
    const turnoId = parseInt(req.params.turnoId);
    const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
    const medico = MedicosRepository.buscarMedicoPorIdTurno(turnoId)
    
    medico.marcarTurnoRealizado(turno)
    res.status(204).json({ mensaje: "realizado" }); //agregue el .json porque sino postman no me mostraba la respuesta 204
  },

  solicitarModificacionFecha(req, res) {
    try {
      const turnoId = parseInt(req.params.turnoId);
      const usuarioId = parseInt(req.body.usuarioId)
      const rol = req.body.rol; 
      const nuevaFecha = req.body.nuevaFecha; 

      if (!nuevaFecha) {
        return res.status(400).json({ error: "Debe especificar una nuevaFecha en el body." });
      }

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      
      if (turno.estadoActual !== Estado.RESERVADO) {
        throw new TurnoInvalido("El turno no se encuentra reservado");
      }

      let actor;

      if (rol === 'PACIENTE') {
        actor = PacientesRepository.obtenerPacientePorId(usuarioId);
        if (turno.paciente?.id !== usuarioId) throw new TurnoInvalido("El turno no pertenece a este paciente");
        
      } else if (rol === 'MEDICO') {
        actor = MedicosRepository.obtenerMedicoPorId(usuarioId);
        if (!actor.turnos.some(t => t.id === turnoId)) throw new TurnoInvalido("El turno no pertenece a este médico");
        
      } else {
        return res.status(400).json({ error: "Rol inválido. Debe especificar 'PACIENTE' o 'MEDICO' en el body." });
      }

      turno.posibleFecha = nuevaFecha;

      //notificar de solicitud cambio (?)
    
      return res.status(200).json({ mensaje: 'Solicitud de cambio de turno enviada exitosamente' });

    } catch (error) {
      if (error instanceof TurnoInexistente || error instanceof PacienteInexistente || error instanceof MedicoInexistente) {
        return res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido) {
        return res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        return res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  },

  aceptarModificacionFecha(req, res) {
    try {
      const turnoId = parseInt(req.params.turnoId);
      const usuarioId = parseInt(req.body.usuarioId)
      const rol = req.body.rol; 

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      
      if (turno.estadoActual !== Estado.RESERVADO) {
        throw new TurnoInvalido("El turno no se encuentra reservado");
      }

      let actor;
      if (rol === 'PACIENTE') {
        actor = PacientesRepository.obtenerPacientePorId(usuarioId);
        if (turno.paciente?.id !== usuarioId) throw new TurnoInvalido("El turno no pertenece a este paciente");
        
      } else if (rol === 'MEDICO') {
        actor = MedicosRepository.obtenerMedicoPorId(usuarioId);
        if (!actor.turnos.some(t => t.id === turnoId)) throw new TurnoInvalido("El turno no pertenece a este médico");
        
      } else {
        return res.status(400).json({ error: "Rol inválido. Debe especificar 'PACIENTE' o 'MEDICO' en el body." });
      }
      turno.fecha = turno.posibleFecha;
      return res.status(200).json({ mensaje: 'Solicitud de cambio de turno aceptada exitosamente' });

    } catch (error) {
      if (error instanceof TurnoInexistente || error instanceof PacienteInexistente || error instanceof MedicoInexistente) {
        return res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido) {
        return res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        return res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  },


  consultarHistorialPaciente(req, res) {
    try {
      const pacienteId = parseInt(req.params.pacienteId);
      
      const historial = TurnosRepository.consultarHistorialPaciente(pacienteId)
      const paciente = PacientesRepository.obtenerPacientePorId(pacienteId)

      
      const historialConCobertura = historial.map(t => aTurnoRestConCobertura(t, paciente, {}, true))

      return res.status(200).json(historialConCobertura); 
    }
    catch (error) {
      if (error instanceof PacienteInexistente) {
        res.status(400).json({ error: error.message });
      } 
      else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  },
  
  buscarTurnos(req, res) {
    const pacienteId = req.params.pacienteId 
    const {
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

      // Primero mapeamos los turnos para que tengan la estructura exacta y el monto calculado
      let turnosMapeados = resultado.turnos.map(t => aTurnoRestConCobertura(t, paciente, filtros))

      // Ahora ordenamos sobre los turnos ya mapeados usando los costos finales o calculados
      if (ordenarPor === 'monto') {
        turnosMapeados.sort((a, b) => {
          // Buscamos si el turno tiene costoFinal (cobertura), monto mapeado, o en su defecto los servicios del médico
          const busquedaEspecialidad = especialidad ?? practica;

          let montoA = a.costoFinal ?? a.monto ?? 0;
          let montoB = b.costoFinal ?? b.monto ?? 0;

          // Si el turno mapeado no tiene el monto expuesto (porque es la ruta /turnos limpia), 
          // pero pidieron ordenar por monto, vamos a buscar el menor o mayor costo de sus servicios disponibles
          if (montoA === 0 && a.medico?.servicios) {
            if (busquedaEspecialidad) {
              const sA = a.medico.servicios.find(s => s.nombre === busquedaEspecialidad);
              montoA = sA?.costo ?? 0;
            } else {
              // Si no filtraron por especialidad pero pidieron ordenar por monto, usamos el servicio más barato/caro
              const costos = a.medico.servicios.map(s => s.costo);
              montoA = orden?.toLowerCase() === 'desc' ? Math.max(...costos, 0) : Math.min(...costos, 0);
            }
          }

          if (montoB === 0 && b.medico?.servicios) {
            if (busquedaEspecialidad) {
              const sB = b.medico.servicios.find(s => s.nombre === busquedaEspecialidad);
              montoB = sB?.costo ?? 0;
            } else {
              const costos = b.medico.servicios.map(s => s.costo);
              montoB = orden?.toLowerCase() === 'desc' ? Math.max(...costos, 0) : Math.min(...costos, 0);
            }
          }

          if (orden?.toLowerCase() === 'desc') {
            return montoB - montoA; // Mayor a Menor
          } else {
            return montoA - montoB; // Menor a Mayor (asc)
          }
        });
      }

      return res.status(200).json({
        turnos: turnosMapeados,
        totalTurnos: resultado.totalTurnos
      })

    } catch (error) {
      if (error instanceof TurnoInvalido) {
        return res.status(400).json({ error: error.message })
      }
      if (error instanceof PacienteInexistente) {
        return res.status(400).json({ error: error.message })
      }
      console.error(error)
      return res.status(500).json({ error: "Error interno del servidor" })
    }
  },
  /*
  buscarTurnos(req, res) {
    const pacienteId = req.params.pacienteId 
    const {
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

      
      if (ordenarPor === 'monto') {
        resultado.turnos.sort((a, b) => {
          
          const busquedaEspecialidad = (especialidad ?? practica)?.toLowerCase();
          
          const servicioA = a.medico?.obtenerServicios().find(s => s.nombre.toLowerCase() === busquedaEspecialidad);
          const servicioB = b.medico?.obtenerServicios().find(s => s.nombre.toLowerCase() === busquedaEspecialidad);

          // Si el turno ya está reservado usa su monto, sino el del servicio del médico, sino 0
          const montoA = a.monto > 0 ? a.monto : (servicioA?.costoServicio ?? 0);
          const montoB = b.monto > 0 ? b.monto : (servicioB?.costoServicio ?? 0);

          if (orden?.toLowerCase() === 'desc') {
            return montoB - montoA; // desc
          } else {
            return montoA - montoB; //asc
          }
        });
      }

      return res.status(200).json({
        turnos: resultado.turnos.map(t => aTurnoRestConCobertura(t, paciente, filtros)),
        totalTurnos: resultado.totalTurnos
      })

    } catch (error) {
      if (error instanceof TurnoInvalido) {
        return res.status(400).json({ error: error.message })
      }
      if (error instanceof PacienteInexistente) {
        return res.status(400).json({ error: error.message })
      }
      console.error(error)
      return res.status(500).json({ error: "Error interno del servidor" })
    }
  },*/
  
};