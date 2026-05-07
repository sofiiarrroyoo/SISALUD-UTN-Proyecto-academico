import { EstadoTurno, Estado } from "./EstadoTurno.js"

export class Turno {     
    id;
    constructor(fecha, hora, monto, especialidad){
        this.fecha = fecha
        this.hora = hora
        this.monto = monto
        this.especialidad = especialidad
        
        this.estadoActual = Estado.DISPONIBLE //siempre disponible x consigna
        this.historialEstados = []
    } 

    cambiarEstado(nuevoEstado, usuario, motivo){
        this.estadoActual = nuevoEstado
        const registro = new EstadoTurno(nuevoEstado, usuario, motivo, new Date())
        this.historialEstados.push(registro)
    }

} 

// --- MINI TEST ---
console.log("PROBANDO TURNO.JS");
const miPrueba = new Turno('2026-05-15', '14:00', 5000, 'Cardiología');

console.log("Estado inicial:", miPrueba.estadoActual); // DISPONIBLE

miPrueba.cambiarEstado(Estado.RESERVADO, "Sofi", "Reserva de prueba");
console.log("Nuevo estado:", miPrueba.estadoActual);
console.log("Historial registrado:", miPrueba.historialEstados.length);