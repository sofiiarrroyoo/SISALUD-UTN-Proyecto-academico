import { Usuario } from "./usuario.js";

export class Paciente extends Usuario {
    constructor(id, nombre, apellido, email, plan){
        super(id, nombre, apellido, email)
        this.plan = plan
        this.turnos = []
    }
}

export class Plan{
    constructor(coberturas){
        this.coberturas=coberturas
    }
}


export class Cobertura{
    constructor(especialidad, tipoCobertura){
        this.especialidad=especialidad
        this.tipoCobertura=tipoCobertura
    }
}

export class TipoCobertura{
    constructor(totalCubierto){
        this.totalCubierto=totalCubierto
    }
}


//Ejemplo de instanciaciones
/*
let total = new TipoCobertura(100)
let parcial50 = new TipoCobertura(50)
let ninguna = new TipoCobertura(0)

let coberturasPremium = [new Cobertura("cardiologia", total), new Cobertura("otorrinolaringologia", parcial50), new Cobertura("odontologia", ninguna)]

let osdePremium = new Plan(coberturasPremium)

let pacientePrueba = new Paciente("1", "Pepe", "Perez", "pepe@example.com", osdePremium)
*/

