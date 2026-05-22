import { EstadoTurno, Estado } from "./EstadoTurno.js"
import { Paciente } from "./paciente.js";
import { TurnoInexistente, TurnoInvalido } from "../excepciones/excepcionesTurnos.js";
export class Turno {     
    id;
    paciente;
    constructor({fecha, hora, monto, especialidad, practica, medico, sede}){
        this.fecha = fecha
        this.hora = hora
        this.monto = monto
        this.especialidad = especialidad
        this.practica = practica
        this.medico = medico
        this.sede = sede
        this.posibleFecha = fecha //por default para no tirar errores con el cambio de fecha
        
        this.estadoActual = Estado.DISPONIBLE //siempre disponible x consigna
        this.historialEstados = []
    } 

    cambiarEstado(nuevoEstado, usuario, motivo){
        this.estadoActual = nuevoEstado
        const registro = new EstadoTurno(nuevoEstado, usuario, motivo, new Date())
        this.historialEstados.push(registro)
    }

    prepararYReservar(paciente, servicioId) {
        if (servicioId && this.medico) {
            const servicio = this.medico.obtenerServicioPorId(parseInt(servicioId));
            this.especialidad = servicio.nombre;
            this.monto = servicio.costoServicio;
        }
        
        this.reservar(paciente);
    }

    reservar(paciente){
        if (!this.estaDisponible()) {
            console.log("estadoActual:" + this.estadoActual)
            throw new TurnoInvalido("El turno ya no se encuentra disponible para reserva.");
        }
        this.paciente = paciente
        this.cambiarEstado(Estado.RESERVADO, paciente, "Reserva realizada por el paciente");

    }

    estaDisponible(){
        return this.estadoActual === Estado.DISPONIBLE
    }

} 

