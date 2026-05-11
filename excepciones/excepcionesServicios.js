export class ServicioInvalido extends Error {
    constructor(mensaje){
        super(`Servicio Inválido: ${mensaje}`)
    }
}

export class ServicioInexistente extends Error {
    constructor(id){
        super(`El servicio con id ${id} no existe`)
    }
}

export class ServicioYaExistente extends Error {
    constructor(nombre, tipo){
        super(`El servicio ${nombre} de tipo ${tipo} ya existe`)
    }
}