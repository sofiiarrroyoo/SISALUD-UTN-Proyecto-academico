import {remove} from "lodash-es";
import {MedicoInexistente} from "../excepciones/excepcionesMedicos.js";
import { Medico } from "../domain/Medico.js";
import { Servicio } from "../domain/Servicio.js";

/*
const servicioPrueba = new Servicio(1, "Cardiologia", "Estudio", 30, 1810)
const servicioPrueba2 = new Servicio(2, "Oftalmologia", "Estudio", 20, 1018)

export const medicoPrueba = new Medico(1, "Juan", "Castro", "juan@example.com", [servicioPrueba])
export const medicoPrueba2 = new Medico(2, "Josefa", "Castro", "josefa@example.com", [servicioPrueba2])
*/
export const medicoPrueba = new Medico(1, "Juan", "Castro", "juan@example.com")
export const medicoPrueba2 = new Medico(2, "Josefa", "Castro", "josefa@example.com")

export const MedicosRepository = {
  medicos: [medicoPrueba, medicoPrueba2],

  agregarMedico(medico){
    medico.id = this.obtenerSiguienteId()
    this.medicos.push(medico);
    return medico
  },

  listar(){
    return this.medicos;
  },

  obtenerMedicoPorId(id){
    const medico = this.medicos.find(p => p.id === id);
    if(!medico){
      throw new MedicoInexistente(id)
    }
    return medico;
  },

  guardarMedico(medicoActualizado){
    remove(this.medicos, p => p.id === medicoActualizado.id)
    this.medicos.push(medicoActualizado);
    return medicoActualizado
  },

  buscarMedicoPorIdTurno(turnoId) {
    const medicoEncontrado = this.medicos.find(medico => 
      medico.turnos.some(turno => turno.id === turnoId)
    );

    if (!medicoEncontrado) {
      throw new MedicoInexistente(`No se encontró ningún médico asociado al turno con ID ${turnoId}`);
    }

    return medicoEncontrado;
  },

  borrar(medico){
    remove(this.medicos, p => p.nombre === medico.nombre);
  },

  obtenerSiguienteId() { //TODO en una DB real no es necesario
    return (this.medicos[this.medicos.length - 1]?.id || 0) + 1;
  },

  // Disponibilidades
  agregarDisponibilidad(medicoId, disponibilidad) {
    const medico = this.obtenerMedicoPorId(medicoId);
    medico.agregarDisponibilidad(disponibilidad);
    return medico;
  },

  obtenerDisponibilidades(medicoId) {
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidades();
  },

  obtenerDisponibilidadPorId(medicoId, idDisponibilidad) {
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidadPorId(idDisponibilidad);
  },

  obtenerDisponibilidadPorDia(medicoId, dia) {
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidadPorDia(dia);
  },

  actualizarDisponibilidad(medicoId, idDisponibilidad, nuevosDatos) {
    const medico = this.obtenerMedicoPorId(medicoId);
    const disponibilidad = medico.actualizarDisponibilidad(idDisponibilidad, nuevosDatos);
    return disponibilidad;
  },

  eliminarDisponibilidad(medicoId, idDisponibilidad) {
    const medico = this.obtenerMedicoPorId(medicoId);
    const disponibilidadEliminada = medico.eliminarDisponibilidad(idDisponibilidad);
    return disponibilidadEliminada;
  },

  //Servicios
  agregarServicio(medicoId, servicio){
    const medico = this.obtenerMedicoPorId(medicoId);
    medico.agregarServicio(servicio);
    return medico;
  },

  obtenerServicios(medicoId){
    const medico= this.obtenerMedicoPorId(medicoId);
    return medico.obtenerServicios();
  },

  obtenerServicioPorId(medicoId,servicioId){
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerServicioPorId(servicioId);
  },

  actualizarServicio(medicoId, servicioId, datos){
    const medico = this.obtenerMedicoPorId(medicoId);
    const servicio = medico.actualizarServicio(servicioId, datos);
    return servicio;
  },

  eliminarServicio(medicoId, servicioId) {
    const medico = this.obtenerMedicoPorId(medicoId);
    const servicioEliminado = medico.eliminarServicio(servicioId);
    return servicioEliminado;  
  },

}
