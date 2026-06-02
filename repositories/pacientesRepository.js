import { Paciente } from "../domain/paciente.js";
import { Plan, Cobertura, TipoCobertura } from "../domain/Plan.js";
import { PacienteInexistente } from "../excepciones/excepcionesPacientes.js";

export class PacientesRepository {
  pacientesCollection;
  planesCollection;

  constructor(db) {
    this.pacientesCollection = db.collection("pacientes");
    this.planesCollection = db.collection("planes");
  }

  pacienteDB(paciente) {
    return {
      id: paciente.id,
      nombre: paciente.nombre,
      apellido: paciente.apellido,
      email: paciente.email,
      planId: paciente.planId
    };
  }

  async instanciarPaciente(data) {
    const plan = await this.obtenerPlanPorId(data.planId);
    return new Paciente(
      data.id,
      data.nombre,
      data.apellido,
      data.email,
      data.planId,
      plan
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
    paciente.plan = await this.obtenerPlanPorId(paciente.planId);
    return paciente;
  }

  async listar() {
    const pacientesData = await this.pacientesCollection.find({}).toArray();
    return await Promise.all(pacientesData.map(data => this.instanciarPaciente(data)));
  }

  async obtenerPacientePorId(id) {
    const pacienteData = await this.pacientesCollection.findOne({ id: parseInt(id) });
    if (!pacienteData) {
      throw new PacienteInexistente(id);
    }

    return await this.instanciarPaciente(pacienteData);
  }

  async guardarPaciente(pacienteActualizado) {
    const resultado = await this.pacientesCollection.updateOne(
      { id: pacienteActualizado.id },
      { $set: this.pacienteDB(pacienteActualizado) }
    );

    if (resultado.matchedCount === 0) {
      throw new PacienteInexistente(pacienteActualizado.id);
    }

    pacienteActualizado.plan = await this.obtenerPlanPorId(pacienteActualizado.planId);
    return pacienteActualizado;
  }

  async borrar(paciente) {
    await this.pacientesCollection.deleteOne({ id: paciente.id });
  }

  async instanciarPlan(planData) {
    if (!planData) return null;
    
    const coberturas = (planData.coberturas || []).map(c =>
      new Cobertura(
        c.especialidad,
        c.porcentaje ?? 0 
      )
    );
  
    return new Plan(coberturas);
  }
  
  async obtenerPlanPorId(planId) {
    if (planId === undefined || planId === null) return null;
    const idABuscar = parseInt(planId);
    const planData = await this.planesCollection.findOne({ id: parseInt(planId) });
  
    return this.instanciarPlan(planData);
  }
}
