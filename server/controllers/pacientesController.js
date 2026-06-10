import { PacienteInexistente } from "../excepciones/excepcionesPacientes.js";
import { Paciente } from "../domain/paciente.js";

const aPacienteRest = (paciente) => ({
    id: paciente.id,
    nombre: paciente.nombre,
    apellido: paciente.apellido,
    email: paciente.email,
    planId: paciente.planId,
    plan: paciente.plan
});

const dePacienteRest = (pacienteRest) => ({
    id: parseInt(pacienteRest.id),
    nombre: pacienteRest.nombre,
    apellido: pacienteRest.apellido,
    email: pacienteRest.email,
    planId: pacienteRest.planId,
});

export class PacientesController {
  pacientesRepository;

  constructor(pacientesRepository) {
    this.pacientesRepository = pacientesRepository;
  }

  async registrarPaciente(req, res) {
    try {
      const pacienteRest = dePacienteRest(req.body);

      if (!pacienteRest.nombre || !pacienteRest.apellido || !pacienteRest.email || !pacienteRest.planId) {
        return res.status(400).json({ error: "Los campos nombre, apellido, email y planId son obligatorios." });
      }

      if (pacienteRest.id) {
        const yaExiste = await this.pacientesRepository.obtenerPacientePorId(pacienteRest.id).catch(() => null);
        if (yaExiste) {
          return res.status(400).json({ error: `El Paciente con id: ${pacienteRest.id} ya existe en la base de datos.` });
        }
      }

      const nuevoPaciente = new Paciente(
        pacienteRest.id,
        pacienteRest.nombre,
        pacienteRest.apellido,
        pacienteRest.email,
        pacienteRest.planId,
        null
      );

      const pacienteCreado = await this.pacientesRepository.agregarPaciente(nuevoPaciente);
      console.log(`Paciente registrado con planId: ${pacienteCreado.planId}`);
      return res.status(201).json(aPacienteRest(pacienteCreado));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "No se pudo registrar el paciente" });
    }
  }

  async modificarPaciente(req, res) {
    try {
      const pacienteId = parseInt(req.params.pacienteId);
      const cambios = dePacienteRest(req.body);

      const pacienteExistente = await this.pacientesRepository.obtenerPacientePorId(pacienteId);

      const pacienteActualizado = new Paciente(
        pacienteExistente.id,
        cambios.nombre ?? pacienteExistente.nombre,
        cambios.apellido ?? pacienteExistente.apellido,
        cambios.email ?? pacienteExistente.email,
        cambios.planId ?? pacienteExistente.planId,
        null
      );

      const guardado = await this.pacientesRepository.guardarPaciente(pacienteActualizado);
      return res.status(200).json(aPacienteRest(guardado));
    } catch (error) {
      if (error instanceof PacienteInexistente) {
        return res.status(404).json({ error: error.message });
      }
      console.error(error);
      return res.status(500).json({ error: "No se pudo modificar el paciente" });
    }
  }

  async eliminarPaciente(req, res) {
    try {
      const pacienteId = parseInt(req.params.pacienteId);
      const paciente = await this.pacientesRepository.obtenerPacientePorId(pacienteId);
      await this.pacientesRepository.borrar(paciente);
      return res.status(200).json({ mensaje: `Paciente con id ${pacienteId} eliminado exitosamente` });
    } catch (error) {
      if (error instanceof PacienteInexistente) {
        return res.status(404).json({ error: error.message });
      }
      console.error(error);
      return res.status(500).json({ error: "No se pudo eliminar el paciente" });
    }
  }

  async listarPacientes(req, res) {
    try {
      const pacientes = await this.pacientesRepository.listar();
      return res.status(200).json(pacientes.map(aPacienteRest));
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "No se pudo listar los pacientes" });
    }
  }

  async obtenerPaciente(req, res) {
    try {
      const pacienteId = parseInt(req.params.pacienteId);
      const paciente = await this.pacientesRepository.obtenerPacientePorId(pacienteId);
      return res.status(200).json(aPacienteRest(paciente));
    } catch (error) {
      if (error instanceof PacienteInexistente) {
        return res.status(404).json({ error: error.message });
      }
      console.error(error);
      return res.status(500).json({ error: "No se pudo obtener el paciente" });
    }
  }
}
