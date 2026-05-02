export class DisponibilidadHoraria {     
    constructor(dia, horaInicio, horaFin){
        this.dia = dia
        this.horaInicio = horaInicio
        this.horaFin = horaFin
    } 

} 

const pruebaDia = new DisponibilidadHoraria('Lunes', '09:00', '18:00');
console.log("Disponibilidad horaria creada:", pruebaDia.dia, pruebaDia.horaInicio, pruebaDia.horaFin);