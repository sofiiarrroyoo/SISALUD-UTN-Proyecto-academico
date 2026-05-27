export const TipoServicio = Object.freeze({
  ESPECIALIDAD: "ESPECIALIDAD",
  PRACTICA: "PRACTICA"
})

export class Servicio {
  constructor(id, nombre, tipo, duracionEnMins, costoServicio) {
    this.id = id
    this.nombre = nombre
    this.tipo = tipo
    this.duracionEnMins = duracionEnMins
    this.costoServicio = costoServicio
  }
}
