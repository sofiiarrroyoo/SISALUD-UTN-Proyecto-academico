import { TurnoInexistente, TurnoInvalido } from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";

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
    medico: datosDelTurno.medico ? (datosDelTurno.medico.nombre + " " + datosDelTurno.medico.apellido) : null,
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
    const montoTurno = turno.obtenerMontoBase();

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
                servicios: turno.medico.obtenerServicios().map(s => ({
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
    }

    if (paciente?.plan && especialidadTurno) {
        const coberturaDominio = turno.obtenerDatosCoberturaPara(paciente);
        
        base.cobertura = coberturaDominio.cobertura;      
        base.costoFinal = coberturaDominio.costoFinal;  
    }

    return base;
};

export class TurnosController {
  medicoRepository;
  pacientesRepository;

  constructor(medicoRepository, pacientesRepository) {
    this.medicoRepository = medicoRepository;
    this.pacientesRepository = pacientesRepository;
  }
  
  async generarTurnos(req, res) {
    try {
      const medicos = await this.medicoRepository.listarMedicos()
      let totalEspaciosCreados = 0

      for (const medico of medicos) {
        const espaciosNuevos = medico.generarTurnosMensuales() 
        medico.espaciosAgenda = espaciosNuevos
        totalEspaciosCreados += espaciosNuevos.length
        await this.medicoRepository.guardarMedico(medico) 
      }

      return res.status(201).json({
          mensaje: `Se generaron ${totalEspaciosCreados} espacios en agenda correctamente.`
      })
    } catch (error) {
        console.error(error)
        return res.status(500).json({ error: "Error interno del servidor" })
    }
  }

  async verTurnos(req, res) {
    const turnos = await this.medicoRepository.listarTurnos();
    res.status(200).json(turnos.map(aTurnoRest));  
  }

  async verTurno(req, res) {
    try{
      const medicoId = parseInt(req.body.medicoId);
      // Mongo ID: ya no usamos parseInt para turnoId
      const turnoId = req.params.turnoId; 
      const turno = await this.medicoRepository.obtenerTurnoPorId(turnoId, medicoId);
      res.status(200).json(aTurnoRest(turno));
    } catch (error) {
      if(error instanceof TurnoInexistente){
        res.status(404).json({
          error: error.message,
        })
      }
    }
  }

  async registrarMedico(req, res) {
    try {
      const { id, nombre, apellido, email } = req.body;
      /*const medicosActivos = await this.medicoRepository.listarMedicos();
      const yaExiste = medicosActivos.some(m => m.id === parseInt(id));

      if (yaExiste) {
        return res.status(400).json({ error: `El Médico con id: ${id} ya existe en la base de datos.` });
      }*/
      const yaExiste = await this.medicoRepository.existeMedico(id)
      if (yaExiste) {
        return res.status(400).json({ error: `El Médico con id: ${id} ya existe en la base de datos.` })
      }

      const nuevoMedico = {
        id: parseInt(id),
        nombre,
        apellido,
        email,
        disponibilidades: [],
        servicios: [],
        espaciosAgenda: []
      };

      const medicoCreado = await this.medicoRepository.agregarMedico(nuevoMedico);
      return res.status(201).json(medicoCreado);
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "No se pudo registrar el médico" });
    }
  }

  async reservarTurno(req, res) {
    try {
      const espacioId = parseInt(req.params.turnoId);
      const pacienteId = parseInt(req.body.pacienteId); 
      const servicioId = parseInt(req.body.servicioId); // Aseguramos que sea int
      const medicoId = parseInt(req.body.medicoId);

      const medico = await this.medicoRepository.obtenerMedicoPorId(medicoId);
      const paciente = await this.pacientesRepository.obtenerPacientePorId(pacienteId);

      const espacio = medico.espaciosAgenda.find(e => String(e.id) === String(espacioId));
      if (!espacio) {
        return res.status(404).json({ error: `Espacio ${espacioId} en agenda del médico ${medico.nombre} no encontrado`});
      }
      const servicio = medico.obtenerServicios().find(s => s.id === servicioId);

      if (!servicio) {
        return res.status(400).json({ 
          error: `El médico ${medico.nombre} ${medico.apellido} no ofrece el servicio con ID ${servicioId}.` 
        });
      }

      // Convertimos el espacio libre en un Turno (pasamos los objetos para que el dominio arme todo)
      const turnoReservado = espacio.convertirEnTurnoReal(paciente, servicio, medico);

      // Persistimos en Mongo. agregarTurno le inyectará el ObjectId generado.
      await this.medicoRepository.agregarTurno(turnoReservado);
      
      // Guardamos al médico para actualizar su agenda (el espacio ahora figura como ocupado)
      await this.medicoRepository.guardarMedico(medico);

      // Notificaciones
      const nuevaNoti = Notificacion.porReserva(turnoReservado, paciente);
      await NotificacionesRepository.agregarNotificacion(nuevaNoti);

      return res.status(200).json(aTurnoRest(turnoReservado));

    } catch (error) {
      if (error instanceof TurnoInexistente || error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido || error.message === "Este espacio ya está ocupado.") {
        res.status(400).json({ error: error.message }); 
      } else if(error instanceof PacienteInexistente){
        res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  }

  async cancelarTurno(req, res) {
    try {
      const { rol, usuarioId, motivo } = req.body;
      const medicoId = parseInt(req.body.medicoId);
      const turnoId = req.params.turnoId; // Mongo ObjectId, sin parseInt

      const turno = await this.medicoRepository.obtenerTurnoPorId(turnoId, medicoId);
      
      const actor = rol === 'PACIENTE' 
        ? await this.pacientesRepository.obtenerPacientePorId(parseInt(usuarioId))
        : await this.medicoRepository.obtenerMedicoPorId(parseInt(usuarioId));

      // Lógica de dominio: cambia estado y libera espacio en la agenda del médico
      turno.validarYCancelar(rol, actor, motivo);
      
      // Persistimos los cambios
      await this.medicoRepository.guardarTurno(turno);
      await this.medicoRepository.guardarMedico(turno.medico);

      const nuevaNoti = Notificacion.porCancelacion(rol, turno, actor, motivo);
      if (nuevaNoti) {
        await NotificacionesRepository.agregarNotificacion(nuevaNoti);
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
  }
  
  async marcarComoRealizado(req, res){
    const turnoId = req.params.turnoId; // Mongo ObjectId, sin parseInt
    const medicoId = parseInt(req.body.medicoId);

    const turno = await this.medicoRepository.obtenerTurnoPorId(turnoId, medicoId);
    
    // Mutamos en memoria
    turno.marcarRealizado();
    
    // Persistimos en la base
    await this.medicoRepository.guardarTurno(turno);
    
    res.status(204).json({ mensaje: "realizado" }); 
  }

  async solicitarModificacionFecha(req, res) {
    try {
      const turnoId = req.params.turnoId; // Mongo ObjectId, sin parseInt
      const usuarioId = parseInt(req.body.usuarioId)
      const medicoId = parseInt(req.body.medicoId);
      const rol = req.body.rol; 
      const nuevaFecha = req.body.nuevaFecha; 

      if (!nuevaFecha) {
        return res.status(400).json({ error: "Debe especificar una nuevaFecha en el body." });
      }
      
      const turno = await this.medicoRepository.obtenerTurnoPorId(turnoId, medicoId);
      const actor = rol === 'PACIENTE' 
        ? await this.pacientesRepository.obtenerPacientePorId(parseInt(usuarioId))
        : await this.medicoRepository.obtenerMedicoPorId(parseInt(usuarioId));    

      // Ejecutamos comportamiento
      turno.validarYSolicitar(rol, actor, nuevaFecha) 
      
      // Persistimos en la base de datos
      await this.medicoRepository.guardarTurno(turno)         
      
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
  }

  async aceptarModificacionFecha(req, res) {
    try {
      const turnoId = req.params.turnoId; // Mongo ObjectId, sin parseInt
      const usuarioId = parseInt(req.body.usuarioId)
      const rol = req.body.rol; 
      const medicoId = parseInt(req.body.medicoId);

      const turno = await this.medicoRepository.obtenerTurnoPorId(turnoId, medicoId);

      const actor = rol === 'PACIENTE' 
        ? await this.pacientesRepository.obtenerPacientePorId(parseInt(usuarioId))
        : await this.medicoRepository.obtenerMedicoPorId(parseInt(usuarioId)); 
        
      // Llamamos a la lógica que te faltaba
      turno.validarYModificarFecha(actor, rol);
      
      // Guardamos tanto el turno actualizado como la agenda del médico (se liberó el espacio anterior)
      await this.medicoRepository.guardarTurno(turno);
      await this.medicoRepository.guardarMedico(turno.medico);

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
  }

  async consultarHistorialPaciente(req, res) {
    try {
      const pacienteId = parseInt(req.params.pacienteId);
      
      const historial = await this.medicoRepository.consultarHistorialPaciente(pacienteId)
      const paciente = await this.pacientesRepository.obtenerPacientePorId(pacienteId)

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
  }
  
  async buscarTurnos(req, res) {
    const pacienteId = req.query.pacienteId 
    const { medicoId, especialidad, practica, sedeId, fechaDesde, fechaHasta, ordenarPor, orden, pagina = 1, limite = 10 } = req.query

    const numeroPagina = parseInt(pagina)
    const limitePorPagina = parseInt(limite)

    try {
      const filtros = { medicoId, especialidad, practica, sedeId, fechaDesde, fechaHasta, ordenarPor, orden }
      Object.keys(filtros).forEach(k => filtros[k] === undefined && delete filtros[k])

      let paciente = null
      if (pacienteId) {
        paciente = await this.pacientesRepository.obtenerPacientePorId(parseInt(pacienteId))
      }

      const resultado = await this.medicoRepository.obtenerPaginados(numeroPagina, limitePorPagina, filtros, paciente)
      
      /*
      if (ordenarPor === 'monto') {
        resultado.turnos = this.medicoRepository.ordenarTurnosPorMonto(resultado.turnos, filtros, paciente);
      }

      return res.status(200).json({
        turnos: resultado.turnos.map(t => aTurnoRestConCobertura(t, paciente, filtros)),
        totalTurnos: resultado.totalTurnos
      })*/
      if (ordenarPor === 'monto') {
        resultado.turnos = await this.medicoRepository.ordenarTurnosPorMonto(resultado.turnos, filtros, paciente);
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
  }
};