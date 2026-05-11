import {remove} from "lodash-es";
import {TurnoInexistente} from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";
import { Estado } from "../domain/EstadoTurno.js"
import { PacientesRepository } from "./pacientesRepository.js";

export const TurnosRepository = {
  turnos: [],

  agregarTurno(turno){
    turno.id = this.obtenerSiguienteId()
    this.turnos.push(turno);
    return turno
  },

  listar(){
    return this.turnos;
  },

  obtenerTurnoPorId(id){
    const turno = this.turnos.find(p => p.id === id);
    if(!turno){
      throw new TurnoInexistente(id)
    }
    return turno;
  },

  guardarTurno(turnoActualizado){
    remove(this.turnos, p => p.id === turnoActualizado.id)
    this.turnos.push(turnoActualizado);
    return turnoActualizado
  },

  borrar(turno){
    remove(this.turnos, p => p.nombre === turno.nombre);
  },

  obtenerSiguienteId() { //TODO en una DB real no es necesario
    return (this.turnos[this.turnos.length - 1]?.id || 0) + 1;
  },

  //busqueda turnos
  obtenerTodos() {
    return this.turnos.filter(turno => turno.estadoActual === Estado.DISPONIBLE)
  },

  consultarHistorialPaciente(pacienteId) {
    PacientesRepository.obtenerPacientePorId(pacienteId); //reviso que el id correponda a un paciente reusando la logica del pacientesRepo
    return this.turnos.filter(turno => turno.paciente && turno.paciente.id === pacienteId);
  },

  obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}, paciente = null) {
    let turnos = this.obtenerTodos()

    if (filtros.medicoId !== undefined) {
      turnos = turnos.filter(t => t.medico.id === filtros.medicoId)
    }

    if (filtros.sedeId !== undefined) {
      turnos = turnos.filter(t => t.sedeId === filtros.sedeId)
    }

    if (filtros.fechaDesde !== undefined) {
      const desde = new Date(filtros.fechaDesde)
      turnos = turnos.filter(t => t.fechaHora >= desde)
    }

    if (filtros.fechaHasta !== undefined) {
      const hasta = new Date(filtros.fechaHasta)
      turnos = turnos.filter(t => t.fechaHora <= hasta)
    }

    if (filtros.especialidad !== undefined) {
      const normalizada = filtros.especialidad.trim().toLowerCase()
      turnos = turnos.filter(t => t.especialidad.trim().toLowerCase() === normalizada)
    }

    if (filtros.practica !== undefined) {
      const normalizada = filtros.practica.trim().toLowerCase()
      turnos = turnos.filter(t => t.practica?.trim().toLowerCase() === normalizada)
    }


    turnos = this.ordenar(turnos, filtros.ordenarPor, filtros.orden, paciente)

    const inicio = (numeroPagina - 1) * limitePorPagina
    const fin = inicio + limitePorPagina

    return {
        turnos: turnos.slice(inicio, fin),
        totalTurnos: turnos.length
    }
  },

  ordenar(turnos, ordenarPor = "fecha", orden = "asc", paciente = null) {
    const factor = orden === "desc" ? -1 : 1

    return [...turnos].sort((a, b) => {
      if (ordenarPor === "costo") {
        const costoA = paciente?.plan
          ? paciente.plan.calcularCosto(a.monto, a.especialidad).costoTotal
          : a.monto
        const costoB = paciente?.plan
          ? paciente.plan.calcularCosto(b.monto, b.especialidad).costoTotal
          : b.monto
        return (costoA - costoB) * factor
        }
      return (new Date(a.fecha) - new Date(b.fecha)) * factor
    })
  }

}
