
import { TurnosRepository } from "../repositories/TurnosRepository.js";
import { TurnoInexistente, TurnoInvalido } from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";

import { PacientesRepository } from "../repositories/pacientesRepository.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";
import { Estado } from "../domain/EstadoTurno.js";

import { medicoPrueba } from "../repositories/medicosRepository.js";
import { PacienteInexistente } from "../excepciones/excepcionesPacientes.js";
import { MedicoInexistente } from "../excepciones/excepcionesMedicos.js";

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

  verTurnos(req, res) {
    res.status(200).json(TurnosRepository.listar().map(aTurnoRest))
  },

  verTurno(req, res) {
    try{
      res.status(200).json(aTurnoRest(TurnosRepository.obtenerTurnoPorId(parseInt(req.params.id))))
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
    try {
      const turnoId = parseInt(req.params.turnoId);
      const pacienteId = parseInt(req.params.pacienteId);
      const motivo = req.body.motivo;

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      const paciente = PacientesRepository.obtenerPacientePorId(pacienteId);

      if (turno.estadoActual !== Estado.RESERVADO || turno.paciente.id !== pacienteId) {
        console.log("estadoActual:" + turno.estadoActual)
        throw new TurnoInvalido("El turno no se encuentra reservado para este cliente");
      }

      turno.cambiarEstado(Estado.CANCELADO, paciente, "Reserva cancelada por el paciente");

      res.status(200).json({ mensaje: 'Turno cancelado exitosamente' });

    } catch (error) {
      if (error instanceof TurnoInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido || error.message.includes("anticipación")) {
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
  
  cancelarTurnoMedico(req, res) {
    try {
      const turnoId = parseInt(req.params.turnoId);
      const medicoId = parseInt(req.params.medicoId);
      const motivo = req.body.motivo;

      const turno = TurnosRepository.obtenerTurnoPorId(turnoId);
      const medico = MedicosRepository.obtenerMedicoPorId(medicoId);

      if (turno.estadoActual !== Estado.RESERVADO || !(medico.turnos.some(turno => turno.id === turnoId))) {
        console.log("estadoActual:" + turno.estadoActual)
        throw new TurnoInvalido("El turno no se encuentra reservado para este medico");
      }

      turno.cambiarEstado(Estado.CANCELADO, medico, "Reserva cancelada por el paciente");

      res.status(200).json({ mensaje: 'Turno cancelado exitosamente' });

    } catch (error) {
      if (error instanceof TurnoInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof TurnoInvalido || error.message.includes("anticipación")) {
        res.status(400).json({ error: error.message });
      } else if(error instanceof MedicoInexistente){
        res.status(400).json({ error: error.message });
      }
      else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  }

};