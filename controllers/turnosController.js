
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
    if (montoTurno === 0 && especialidadTurno && turno.medico) {
        const servicio = turno.medico.obtenerServicios().find(
            s => s.nombre === especialidadTurno
        );
        montoTurno = servicio?.costoServicio ?? 0;
    }

    let medicoMapeado = null;
    if (turno.medico) {
        if (esHistorial || busqueda) {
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


export const TurnosController = {
  //TO DO: hacer periodico esto LISTOO
  crearTurno(req, res){
    try{
      const turno = MedicosRepository.agregarTurno(new Turno(deTurnoRest(req.body)))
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
      const medicos = MedicosRepository.listarMedicos()
      let totalEspaciosCreados = 0

      for (const medico of medicos) {
        // 1. El dominio genera los casilleros horarios puros en memoria
        const espaciosNuevos = medico.generarTurnosMensuales() 

        // 2. Los asociamos al médico (como todavía es en memoria, con el push ya se actualiza el objeto del repositorio)
        medico.espaciosAgenda = espaciosNuevos
        
        totalEspaciosCreados += espaciosNuevos.length
      }

      return res.status(201).json({
          mensaje: `Se generaron ${totalEspaciosCreados} espacios en agenda correctamente.`
      })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error interno del servidor" })
    }
  },
  /*
  generarTurnos(req, res) {
    try {
      const medicos = MedicosRepository.listarMedicos()
      let totalGenerados = 0

      for (const medico of medicos) {
        const turnosNuevos = medico.generarTurnosMensuales() 

        for (const turno of turnosNuevos) {
            const turnoGuardado = MedicosRepository.agregarTurno(turno) // Se guarda en el repo gral
            medico.agregarTurno(turnoGuardado) // Se le asigna a la lista del médico
            totalGenerados++ 
        }
      }

      return res.status(201).json({
          mensaje: `Se generaron ${totalGenerados} turnos`
      })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error interno del servidor" })
    }
  },*/
  
  
  //mas de debug, para ver todos los turnos juntos
  verTurnos(req, res) {
    res.status(200).json(MedicosRepository.listarTurnos().map(aTurnoRest))
  },

  verTurno(req, res) {
    try{
      res.status(200).json(aTurnoRest(MedicosRepository.obtenerTurnoPorId(parseInt(req.params.turnoId))))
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
      const servicioId = req.body.servicioId;

      const turno = MedicosRepository.obtenerTurnoPorId(turnoId);
      const paciente = PacientesRepository.obtenerPacientePorId(pacienteId);

      // Delegamos TODO al dominio en una sola línea
      turno.prepararYReservar(paciente, servicioId);
      
      const medico = turno.medico;
      if (medico) {
        const nuevaNoti = Notificacion.porReserva(turno, paciente);
        NotificacionesRepository.agregarNotificacion(nuevaNoti);
      }

      return res.status(200).json(aTurnoRest(turno));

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
  /*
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
  */

  cancelarTurno(req, res) {
    try {
      const { rol, usuarioId, motivo } = req.body;
      const turnoId = parseInt(req.params.turnoId);

      const turno = MedicosRepository.obtenerTurnoPorId(turnoId);
      
      // Buscamos la entidad correspondiente en su repositorio según el rol que venga en el body
      const actor = rol === 'PACIENTE' 
        ? PacientesRepository.obtenerPacientePorId(parseInt(usuarioId))
        : MedicosRepository.obtenerMedicoPorId(parseInt(usuarioId));

      // El turno valida sus reglas de negocio y se cancela a sí mismo
      turno.validarYCancelar(rol, actor, motivo);

      const nuevaNoti = Notificacion.porCancelacion(rol, turno, actor, motivo);
      if (nuevaNoti) {
        NotificacionesRepository.agregarNotificacion(nuevaNoti);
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
  /*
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
  },*/

  marcarComoRealizado(req, res){
    const turnoId = parseInt(req.params.turnoId);
    const turno = MedicosRepository.obtenerTurnoPorId(turnoId);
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

      const turno = MedicosRepository.obtenerTurnoPorId(turnoId);
      //validacion
      if (turno.estadoActual !== Estado.RESERVADO) {
        throw new TurnoInvalido("El turno no se encuentra reservado");
      }

      let actor;
      //mas validacion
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

      const turno = MedicosRepository.obtenerTurnoPorId(turnoId);
      //VALIDACION pasar a dominio
      if (turno.estadoActual !== Estado.RESERVADO) {
        throw new TurnoInvalido("El turno no se encuentra reservado");
      }
      //validacion aca tambien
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
      
      const historial = MedicosRepository.consultarHistorialPaciente(pacienteId)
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
  
  //temporal, le paso lo de calcular monto al repo
  buscarTurnos(req, res) {
    const pacienteId = req.query.pacienteId 
    const { medicoId, especialidad, practica, sedeId, fechaDesde, fechaHasta, ordenarPor, orden, pagina = 1, limite = 10 } = req.query

    const numeroPagina = parseInt(pagina)
    const limitePorPagina = parseInt(limite)

    try {
      const filtros = { medicoId, especialidad, practica, sedeId, fechaDesde, fechaHasta, ordenarPor, orden }
      Object.keys(filtros).forEach(k => filtros[k] === undefined && delete filtros[k])

      let paciente = null
      if (pacienteId) {
        paciente = PacientesRepository.obtenerPacientePorId(parseInt(pacienteId))
      }

      // 1. Obtenemos los turnos paginados nativos
      const resultado = MedicosRepository.obtenerPaginados(numeroPagina, limitePorPagina, filtros, paciente)

      // 2. Si piden ordenar por monto, le delegamos el trabajo pesado al Repositorio
      if (ordenarPor === 'monto') {
        resultado.turnos = MedicosRepository.ordenarTurnosPorMonto(resultado.turnos, filtros, paciente);
      }

      // 3. El controlador mapea el resultado final limpito
      return res.status(200).json({
        turnos: resultado.turnos.map(t => aTurnoRestConCobertura(t, paciente, filtros)),
        totalTurnos: resultado.totalTurnos
      })

    } catch (error) {
      if (error instanceof TurnoInvalido || error instanceof PacienteInexistente) {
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

      
      let turnosMapeados = resultado.turnos.map(t => aTurnoRestConCobertura(t, paciente, filtros))

      if (ordenarPor === 'monto') {
        turnosMapeados.sort((a, b) => {
          const busquedaEspecialidad = especialidad ?? practica;

          let montoA = a.costoFinal ?? a.monto ?? 0;
          let montoB = b.costoFinal ?? b.monto ?? 0;

          if (montoA === 0 && a.medico?.servicios) {
            if (busquedaEspecialidad) {
              const sA = a.medico.servicios.find(s => s.nombre === busquedaEspecialidad);
              montoA = sA?.costo ?? 0;
            } else {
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
  },*/
  
  
};