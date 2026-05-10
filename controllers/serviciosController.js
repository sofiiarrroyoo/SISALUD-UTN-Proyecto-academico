import { MedicosRepository } from "../repositories/medicosRepository.js"
import { MedicoInexistente } from "../excepciones/excepcionesMedicos.js"
import { ServicioInexistente, ServicioYaExistente, ServicioInvalido } from "../excepciones/excepcionesServicios.js"
import { Servicio } from "../domain/Servicio.js"

const aServicioRest = (servicio) => {
  return {
    id: servicio.id,
    nombre: servicio.nombre,
    tipo: servicio.tipo
  }
}

export const ServiciosController = {

  listarServicios(req, res) {
    // TODO
  },

  obtenerServicio(req, res) {
    // TODO
  },

  crearServicio(req, res) {
    //TODO
  },

  actualizarServicio(req, res) {
    // TODO
  },

  eliminarServicio(req, res) {
    // TODO
  }
}