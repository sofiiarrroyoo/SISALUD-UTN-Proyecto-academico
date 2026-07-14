import { Turno } from "./Turno.js";

export class EspacioEnAgenda {
    constructor(id, fecha, hora, sede) {
        this.id = id;
        this.fecha = fecha; 
        this.hora = hora;   
        this.sede = sede;
        this.ocupado = false; // Nace libre
    }

    ocupar() {
        if (this.ocupado) {
            throw new Error("Este espacio ya está ocupado.");
        }
        this.ocupado = true;
    }

    liberar() {
        this.ocupado = false;
    }

    convertirEnTurnoReal(paciente, servicio, medico) {
        this.ocupar(); 

        return new Turno({
            id: null, // Dejamos que Mongo lo asigne automáticamente al insertarlo
            paciente: paciente,
            medico: medico, 
            especialidad: servicio.nombre,
            monto: servicio.costoServicio,
            fecha: this.fecha,
            hora: this.hora,
            sede: this.sede,
            estadoActual: "RESERVADO"
        });
    }
}