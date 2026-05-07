import { Usuario } from "./Usuario.js"
import { Estado } from "./EstadoTurno.js"

export class Medico extends Usuario {
    turnos = [];
    constructor(id, nombre, apellido, email, especialidades = [], sedes = []) {
        super(id, nombre, apellido, email)
        this.especialidades = especialidades
        this.sedes = sedes
        this.disponibilidades = []
    }

    agregarDisponibilidad(disponibilidad) {
        this.disponibilidades.push(disponibilidad)
    }

    marcarTurnoRealizado(turno, motivo) {
        turno.cambiarEstado(Estado.REALIZADO, this, motivo)
    }

    agregarTurno(turno){
        this.turnos.push(turno)
    }
}