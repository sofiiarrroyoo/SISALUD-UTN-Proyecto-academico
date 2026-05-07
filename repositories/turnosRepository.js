import {remove} from "lodash-es";
import {TurnoInexistente} from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";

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
  }
}
