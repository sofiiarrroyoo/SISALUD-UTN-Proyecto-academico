export class DisponibilidadHoraria {     
    constructor(id, dia, horaInicio, horaFin, sede) {
    this.id = id
    this.dia = dia
    this.horaInicio = horaInicio
    this.horaFin = horaFin
    this.sede = sede
    }

    validar() {
        if (!this.esValidoDia(this.dia)) {
            throw new Error(`Día inválido: ${this.dia}`)
        }

        this.validarHoras()
        return true
    }

    validarHoras() {
        const horaInicioNum = this.convertirHoraAMinutos(this.horaInicio)
        const horaFinNum = this.convertirHoraAMinutos(this.horaFin)
        
        if (horaInicioNum >= horaFinNum) {
            throw new Error("La hora de inicio debe ser menor a la hora de fin")
        }
        return true
    }

    convertirHoraAMinutos(hora) {
        const [h, m] = hora.split(':').map(Number)
        return h * 60 + m
    }

    esValidoDia(dia) {
        const diasValidos = ['Lunes', 'Martes', 'Miércoles','Miercoles', 'Jueves', 'Viernes', 'Sábado','Sabado', 'Domingo',
            'lunes', 'martes', 'miércoles', 'miercoles','jueves', 'viernes', 'sábado', 'sabado','domingo']
        return diasValidos.includes(dia)
    }

    solapaCon(otraDisponibilidad) {
        if (this.dia !== otraDisponibilidad.dia) {
            return false
        }

        const inicio1 = this.convertirHoraAMinutos(this.horaInicio)
        const fin1 = this.convertirHoraAMinutos(this.horaFin)
        const inicio2 = this.convertirHoraAMinutos(otraDisponibilidad.horaInicio)
        const fin2 = this.convertirHoraAMinutos(otraDisponibilidad.horaFin)

        return inicio1 < fin2 && inicio2 < fin1
    }

    obtenerInformacion() {
        return {
            id: this.id,
            dia: this.dia,
            horaInicio: this.horaInicio,
            horaFin: this.horaFin
        }
    }
}