import { MedicosRepository } from "../repositories/medicosRepository.js"
import { MedicoInexistente } from "../excepciones/excepcionesMedicos.js"
import { ServicioInexistente, ServicioYaExistente, ServicioInvalido } from "../excepciones/excepcionesServicios.js"
import { Servicio } from "../domain/Servicio.js"
/*
const aServicioRest = (servicio) => {
  return {
    id: servicio.id,
    nombre: servicio.nombre,
    tipo: servicio.tipo
  }
}*/

const aServicioRest = (servicio) => {
  return {
    id: servicio.id,
    nombre: servicio.nombre,
    tipo: servicio.tipo,
    duracionEnMins: servicio.duracionEnMins,
    costoServicio: servicio.costoServicio
  }
}


export class ServiciosController  {
  medicosRepository;

  constructor(medicosRepository) {
    this.medicosRepository = medicosRepository;
  }
  async listarServicios(req, res) {

    try {
      const medicoId = parseInt(req.params.medicoId)
      const servicios = await this.medicosRepository.obtenerServicios(medicoId)
      res.status(200).json(servicios.map(aServicioRest))
    } catch (error) {
      if (error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message })
      } else {
        res.status(500).json({ error: "Error interno del servidor" })
      }
    }
  }

  async listarEspecialidadesUnicas(req, res) {
    try {
      // 1. Obtenemos todos los médicos
      const medicos = await this.medicosRepository.listarMedicos();
      
      // 2. Usamos un Set para asegurar que no haya duplicados
      const especialidadesSet = new Set();

      medicos.forEach(medico => {
        const servicios = typeof medico.obtenerServicios === 'function' 
          ? medico.obtenerServicios() 
          : (medico.servicios || []);

        servicios.forEach(servicio => {
          if (servicio.nombre) {
            especialidadesSet.add(servicio.nombre.trim());
          }
        });
      });

      // 3. Convertimos el Set a Array y lo ordenamos alfabéticamente
      const especialidadesUnicas = Array.from(especialidadesSet).sort();

      // Devolvemos el array limpio: ["Cardiología", "Consulta", "Oftalmología", ...]
      res.status(200).json(especialidadesUnicas);
    } catch (error) {
      console.error("Error al listar especialidades únicas:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  }

  async obtenerServicio(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId)
      const servicioId = parseInt(req.params.servicioId)
      const servicio = await this.medicosRepository.obtenerServicioPorId(medicoId, servicioId)
      res.status(200).json(aServicioRest(servicio))
    } catch (error) {
      if (error instanceof MedicoInexistente || error instanceof ServicioInexistente) {
        res.status(404).json({ error: error.message })
      } else {
        res.status(500).json({ error: "Error interno del servidor" })
      }
    }
  }

  async crearServicio(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId)

      const { nombre, tipo, duracionEnMins, costoServicio } = req.body

      const servicios = await this.medicosRepository.obtenerServicios(medicoId)
      const idServicio = (servicios.length > 0 ? Math.max(...servicios.map(s => s.id)) : 0) + 1

      const nuevoServicio = new Servicio(idServicio, nombre, tipo, duracionEnMins, costoServicio)
/*
      const medico = await this.medicosRepository.obtenerMedicoPorId(medicoId)
      const idServicio = medico.servicios.length + 1
      const nuevoServicio = new Servicio(
        idServicio,
        req.body.nombre,
        req.body.tipo,
        req.body.duracionEnMins,
        req.body.costoServicio
      )
      //const nuevoServicio = new Servicio(idServicio, req.body.nombre, req.body.tipo)
*/
      await this.medicosRepository.agregarServicio(medicoId, nuevoServicio)
      res.status(201).json(aServicioRest(nuevoServicio))
    } catch (error) {
      if (error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message })
      } else if (error instanceof ServicioYaExistente) {
        res.status(409).json({ error: error.message })
      } else if (error instanceof ServicioInvalido) {
        res.status(400).json({ error: error.message })
      } else {
        res.status(500).json({ error: "Error interno del servidor" })
      }
    }
  }

  async actualizarServicio(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId)
      const servicioId = parseInt(req.params.servicioId)
      const servicioActualizado = await this.medicosRepository.actualizarServicio(medicoId, servicioId, req.body)
      res.status(200).json(aServicioRest(servicioActualizado))
    } catch (error) {
      if (error instanceof MedicoInexistente || error instanceof ServicioInexistente) {
        res.status(404).json({ error: error.message })
      } else {
        res.status(500).json({ error: "Error interno del servidor" })
      }
    }
  }

  async eliminarServicio(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId)
      const servicioId = parseInt(req.params.servicioId)

       await this.medicosRepository.eliminarServicio(medicoId, servicioId)

      res.status(200).json({ mensaje: "Servicio eliminado exitosamente" })
    } catch (error) {
      if (error instanceof MedicoInexistente || error instanceof ServicioInexistente) {
        res.status(404).json({ error: error.message })
      } else {
        res.status(500).json({ error: "Error interno del servidor" })
      }
    }
  }
}