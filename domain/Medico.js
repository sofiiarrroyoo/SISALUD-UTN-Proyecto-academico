import { Estado } from "./EstadoTurno.js"
import { SolapamientoDeDisponibilidades, DisponibilidadInvalida, DisponibilidadInexistente } from "../excepciones/excepcionesMedicos.js"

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
        try {
            disponibilidad.validar()
        } catch (error) {
            throw new DisponibilidadInvalida(error.message)
        }
        
        const hayaSolape = this.disponibilidades.some(d => d.solapaCon(disponibilidad))
        if (hayaSolape) {
            throw new SolapamientoDeDisponibilidades(`Ya existe una disponibilidad que se solapa en ${disponibilidad.dia}`)
        }
        
        this.disponibilidades.push(disponibilidad)
        return disponibilidad
    }

    eliminarDisponibilidad(idDisponibilidad) {
        const index = this.disponibilidades.findIndex(d => d.id === idDisponibilidad)
        if (index === -1) {
            throw new DisponibilidadInexistente(`No se encontró disponibilidad con id ${idDisponibilidad}`)
        }
        return this.disponibilidades.splice(index, 1)[0]
    }

    obtenerDisponibilidades() {
        return this.disponibilidades
    }

    obtenerDisponibilidadPorId(id) {
        const disponibilidad = this.disponibilidades.find(d => d.id === id)
        if (!disponibilidad) {
            throw new DisponibilidadInexistente(`No se encontró disponibilidad con id ${id}`)
        }
        return disponibilidad
    }

    obtenerDisponibilidadPorDia(dia) {
        return this.disponibilidades.filter(d => d.dia === dia)
    }

    actualizarDisponibilidad(idDisponibilidad, nuevosDatos) {
        const disponibilidad = this.obtenerDisponibilidadPorId(idDisponibilidad)
        
        if (nuevosDatos.horaInicio) {
            disponibilidad.horaInicio = nuevosDatos.horaInicio
        }
        if (nuevosDatos.horaFin) {
            disponibilidad.horaFin = nuevosDatos.horaFin
        }
        if (nuevosDatos.dia) {
            disponibilidad.dia = nuevosDatos.dia
        }

        try {
            disponibilidad.validar()
        } catch (error) {
            throw new DisponibilidadInvalida(error.message)
        }

        const hayaSolape = this.disponibilidades.some(d => d.id !== idDisponibilidad && d.solapaCon(disponibilidad))
        if (hayaSolape) {
            throw new SolapamientoDeDisponibilidades(`La disponibilidad modificada se solapa con otra existente en ${disponibilidad.dia}`)
        }

        return disponibilidad
    }

    marcarTurnoRealizado(turno, motivo) {
        turno.cambiarEstado(Estado.REALIZADO, this, motivo)
    }

    agregarTurno(turno){
        this.turnos.push(turno)
    }
}