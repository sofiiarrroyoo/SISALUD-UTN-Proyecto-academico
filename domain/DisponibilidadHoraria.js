import { DisponibilidadInvalida } from "../excepciones/excepcionesMedicos.js"

export class DisponibilidadHoraria {     
    constructor(id, numero, mes, anio, horaInicio, horaFin, sede) {
    this.id = id
    this.numero = numero
    this.mes = mes
    this.anio = anio
    this.horaInicio = horaInicio
    this.horaFin = horaFin
    this.sede = sede
    }

    validar() {
        if (!this.esValidaFecha()) {
            throw new DisponibilidadInvalida("Fecha inválida");
        }

        if (!this.validarHoras()) {
            throw new DisponibilidadInvalida("La hora de inicio debe ser anterior a la hora de fin");
        }

        return true;
    }

    esValidaFecha() {
        const fecha = new Date(this.anio, this.mes - 1, this.numero);

        return fecha.getFullYear() === this.anio && 
            fecha.getMonth() === (this.mes - 1) && 
            fecha.getDate() === this.numero;
    }

    validarHoras() {
        const inicio = this.convertirHoraAMinutos(this.horaInicio);
        const fin = this.convertirHoraAMinutos(this.horaFin);
        return inicio < fin;
    }

    convertirHoraAMinutos(hora) {
        const [h, m] = hora.split(':').map(Number)
        return h * 60 + m
    }

    static convertirMesANumero(mes) {
        if (typeof mes === 'number') return mes
        
        const mesesATexto = {
            "enero": 1, "febrero": 2, "marzo": 3, "abril": 4,
            "mayo": 5, "junio": 6, "julio": 7, "agosto": 8,
            "septiembre": 9, "octubre": 10, "noviembre": 11, "diciembre": 12
        }
        
        return mesesATexto[mes.trim().toLowerCase()] ?? null
    }

    solapaCon(otraDisponibilidad) {
        if (this.anio !== otraDisponibilidad.anio || 
            this.mes !== otraDisponibilidad.mes || 
            this.numero !== otraDisponibilidad.numero) {
            return false;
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
            numero: this.numero,
            mes: this.mes,
            anio: this.anio,
            horaInicio: this.horaInicio,
            horaFin: this.horaFin
        }
    }
}