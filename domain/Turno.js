import { EstadoTurno, Estado } from "./EstadoTurno.js"
import { Paciente } from "./paciente.js";
export class Turno {     
    id;
    paciente;
    constructor({fecha, hora, monto, especialidad}){
        this.fecha = fecha
        this.hora = hora
        this.monto = monto
        this.especialidad = especialidad
        this.posibleFecha = fecha //por default para no tirar errores con el cambio de fecha
        
        this.estadoActual = Estado.DISPONIBLE //siempre disponible x consigna
        this.historialEstados = []
    } 

    cambiarEstado(nuevoEstado, usuario, motivo){
        this.estadoActual = nuevoEstado
        const registro = new EstadoTurno(nuevoEstado, usuario, motivo, new Date())
        this.historialEstados.push(registro)
    }

    reservar(paciente){
        this.paciente = paciente
    }

} 

// --- MINI TEST ---
/*
console.log("PROBANDO TURNO.JS");
const miPrueba = new Turno('2026-05-15', '14:00', 5000, 'Cardiología');

console.log("Estado inicial:", miPrueba.estadoActual); // DISPONIBLE

miPrueba.cambiarEstado(Estado.RESERVADO, "Sofi", "Reserva de prueba");
console.log("Nuevo estado:", miPrueba.estadoActual);
console.log("Historial registrado:", miPrueba.historialEstados.length);
*/