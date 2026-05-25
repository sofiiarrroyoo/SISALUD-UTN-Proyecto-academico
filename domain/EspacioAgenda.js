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
}