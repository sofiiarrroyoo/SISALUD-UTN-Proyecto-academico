export class EstadoTurno{
    constructor(estado, usuarioResponsable, motivo, fechaCambio){
        this.estado = estado
        this.usuarioResponsable = usuarioResponsable
        this.motivo = motivo
        this.fechaCambio = fechaCambio
    }
}

export const Estado = Object.freeze({
    DISPONIBLE: 'DISPONIBLE',
    RESERVADO: 'RESERVADO',
    CONFIRMADO: 'CONFIRMADO',
    CANCELADO: 'CANCELADO',
    REALIZADO: 'REALIZADO'
})