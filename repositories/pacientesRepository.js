import {remove} from "lodash-es";
import {PacienteInexistente} from "../excepciones/excepcionesPacientes.js";
import { Paciente} from "../domain/paciente.js";
import { Plan, TipoCobertura, Cobertura} from "../domain/Plan.js";

let total = new TipoCobertura(100)
let parcial50 = new TipoCobertura(50)
let ninguna = new TipoCobertura(0)

let coberturasPremium = [new Cobertura("cardiologia", total), new Cobertura("otorrinolaringologia", parcial50), new Cobertura("odontologia", ninguna)]

let osdePremium = new Plan(coberturasPremium)

let pacientePrueba = new Paciente(1, "Pepe", "Perez", "pepe@example.com", osdePremium)
let pacientePrueba2 = new Paciente(2, "Pepa", "Perez", "pepa@example.com", osdePremium)

export const PacientesRepository = {
  pacientes: [pacientePrueba, pacientePrueba2],

  agregarPaciente(paciente){
    paciente.id = this.obtenerSiguienteId()
    this.pacientes.push(paciente);
    return paciente
  },

  listar(){
    return this.pacientes;
  },

  obtenerPacientePorId(id){
    const paciente = this.pacientes.find(p => p.id === id);
    if(!paciente){
      throw new PacienteInexistente(id)
    }
    return paciente;
  },

  guardarPaciente(pacienteActualizado){
    remove(this.pacientes, p => p.id === pacienteActualizado.id)
    this.pacientes.push(pacienteActualizado);
    return pacienteActualizado
  },

  borrar(paciente){
    remove(this.pacientes, p => p.nombre === paciente.nombre);
  },

  obtenerSiguienteId() { //TODO en una DB real no es necesario
    return (this.pacientes[this.pacientes.length - 1]?.id || 0) + 1;
  }
}
