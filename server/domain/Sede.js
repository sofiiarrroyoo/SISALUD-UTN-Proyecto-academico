export class Sede {     
    constructor(calle, numero, localidad){
        this.calle = calle
        this.numero = numero
        this.localidad = localidad
    } 

} 

const sedePrueba = new Sede('Mozart', '2300', 'Lugano');
console.log("Sede creada:", sedePrueba.calle, sedePrueba.numero, sedePrueba.localidad);