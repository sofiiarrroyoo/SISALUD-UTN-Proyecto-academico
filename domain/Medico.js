import { Estado } from "./EstadoTurno.js"

export class Medico {
    turnos = [];
    constructor(id, nombre, apellido, email, especialidades = [], sedes = []) {
        this.id = id;
        this.nombre = nombre;
        this.apellido = apellido;
        this.email = email;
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