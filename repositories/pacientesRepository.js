import { Paciente } from "../domain/paciente.js";
import { Plan, Cobertura, TipoCobertura } from "../domain/Plan.js";
import { PacienteInexistente } from "../excepciones/excepcionesPacientes.js";

export class PacientesRepository {
  pacientesCollection;

  constructor(db) {
    this.pacientesCollection = db.collection("pacientes");
  }

  pacienteDB(paciente) {
    return {
      id: paciente.id,
      nombre: paciente.nombre,
      apellido: paciente.apellido,
      email: paciente.email,
      obraSocial: paciente.obraSocial || null,
      plan: paciente.plan ? {
        coberturas: paciente.plan.coberturas?.map(c => ({
          especialidad: c.especialidad,
          tipoCobertura: {
            totalCubierto: c.tipoCobertura?.totalCubierto ?? 0
          }
        })) || []
      } : null
    };
  }

  instanciarPlan(planData) {
    if (!planData) return null;

    const coberturas = (planData.coberturas || []).map(c =>
      new Cobertura(
        c.especialidad,
        new TipoCobertura(c.tipoCobertura?.totalCubierto ?? 0)
      )
    );

    return new Plan(coberturas);
  }

  instanciarPaciente(data) {
    return new Paciente(
      data.id,
      data.nombre,
      data.apellido,
      data.email,
      this.instanciarPlan(data.plan),
      data.obraSocial || null
    );
  }

  async obtenerSiguienteId() {
    const ultimoPaciente = await this.pacientesCollection
      .find({})
      .sort({ id: -1 })
      .limit(1)
      .next();

    return (ultimoPaciente?.id || 0) + 1;
  }

  async agregarPaciente(paciente) {
    if (!paciente.id) {
      paciente.id = await this.obtenerSiguienteId();
    }

    await this.pacientesCollection.insertOne(this.pacienteDB(paciente));
    return paciente;
  }

  async listar() {
    const pacientesData = await this.pacientesCollection.find({}).toArray();
    return pacientesData.map(data => this.instanciarPaciente(data));
  }

  async obtenerPacientePorId(id) {
    const pacienteData = await this.pacientesCollection.findOne({ id: parseInt(id) });
    if (!pacienteData) {
      throw new PacienteInexistente(id);
    }

    return this.instanciarPaciente(pacienteData);
  }

  async guardarPaciente(pacienteActualizado) {
    const resultado = await this.pacientesCollection.updateOne(
      { id: pacienteActualizado.id },
      { $set: this.pacienteDB(pacienteActualizado) }
    );

    if (resultado.matchedCount === 0) {
      throw new PacienteInexistente(pacienteActualizado.id);
    }

    return pacienteActualizado;
  }

  async borrar(paciente) {
    await this.pacientesCollection.deleteOne({ id: paciente.id });
  }
}
