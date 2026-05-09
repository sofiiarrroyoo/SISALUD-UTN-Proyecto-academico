export class DisponibilidadInexistente extends Error {
    constructor(mensaje) {
        super(`Disponibilidad inexistente: ${mensaje}`);
        this.name = "DisponibilidadInexistente";
    }
}

export class DisponibilidadInvalida extends Error {
    constructor(mensaje) {
        super(`Disponibilidad inválida: ${mensaje}`);
        this.name = "DisponibilidadInvalida";
    }
}

export class SolapamientoDeDisponibilidades extends Error {
    constructor(mensaje) {
        super(`Solapamiento de disponibilidades: ${mensaje}`);
        this.name = "SolapamientoDeDisponibilidades";
    }
}
