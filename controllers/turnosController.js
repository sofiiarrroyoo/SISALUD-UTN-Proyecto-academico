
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
      const espacioId = parseInt(req.params.turnoId); // El ID recibido es el del EspacioEnAgenda
      const pacienteId = parseInt(req.body.pacienteId); 
      const servicioId = req.body.servicioId;
      const medicoId = parseInt(req.body.medicoId); // Necesitamos saber de qué médico es la agenda

      // 1. Buscamos los actores reales en sus repositorios
      const medico = MedicosRepository.obtenerMedicoPorId(medicoId);
      const paciente = PacientesRepository.obtenerPacientePorId(pacienteId);

      // 2. Buscamos el espacio dentro de la agenda del médico
      const espacio = medico.espaciosAgenda.find(e => e.id === espacioId);
      if (!espacio) {
        return res.status(404).json({ error: "Espacio en agenda no encontrado" });
      }

      // 3. El dominio hace su magia: pasamos el espacio a ocupado (si ya estaba ocupado, tira excepción)
      espacio.ocupar();

      // 4. Buscamos el servicio del médico para calcular monto y especialidad
      const servicio = medico.obtenerServicios().find(s => s.id === servicioId) || medico.obtenerServicios()[0];

      // 5. HACEMOS NACER EL TURNO REAL (Nace completo, agregación pura)
      // Usamos la lista de Turnos globales para darle un ID autoincremental
      const nuevoTurnoId = MedicosRepository.obtenerSiguienteIdTurno(); 
      
      const turnoReservado = new Turno({
        id: nuevoTurnoId,
        paciente: paciente,
        medico: medico,
        especialidad: servicio?.nombre || "Consulta General",
        monto: servicio?.costoServicio ?? 0,
        fecha: espacio.fecha,
        hora: espacio.hora,
        sede: espacio.sede,
        estadoActual: "RESERVADO"
      });

      // 6. Lo guardamos en el nuevo repositorio independiente de Turnos
      if (!medico.turnosReservados) {
        medico.turnosReservados = [];
      }
      medico.turnosReservados.push(turnoReservado);  
          
      // 7. Tu lógica de notificaciones intacta
      const nuevaNoti = Notificacion.porReserva(turnoReservado, paciente);
      NotificacionesRepository.agregarNotificacion(nuevaNoti);

      // Retornamos el turno creado mapeado como a vos te gusta
      return res.status(200).json(aTurnoRest(turnoReservado));

    } catch (error) {
      // Mantenemos tus mismos catch de excepciones
      if (error instanceof TurnoInexistente || error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido || error.message === "Este espacio ya está ocupado.") {
        res.status(400).json({ error: error.message }); // Ataja si ya estaba ocupado
      } else if(error instanceof PacienteInexistente){
        res.status(400).json({ error: error.message });
      } else {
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
  },*/
  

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

      const resultado = MedicosRepository.obtenerPaginados(numeroPagina, limitePorPagina, filtros, paciente)

      if (ordenarPor === 'monto') {
        resultado.turnos = MedicosRepository.ordenarTurnosPorMonto(resultado.turnos, filtros, paciente);
      }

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

  
    
  
};