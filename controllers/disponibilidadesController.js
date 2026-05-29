import { MedicosRepository } from "../repositories/medicosRepository.js";
import { MedicoInexistente, SolapamientoDeDisponibilidades, DisponibilidadInvalida, DisponibilidadInexistente } from "../excepciones/excepcionesMedicos.js";
import { DisponibilidadHoraria } from "../domain/DisponibilidadHoraria.js";

const aDisponibilidadRest = (disponibilidad) => {
  return {
    id: disponibilidad.id,
    numero: disponibilidad.numero, 
    mes: disponibilidad.mes,
    anio: disponibilidad.anio,
    horaInicio: disponibilidad.horaInicio,
    horaFin: disponibilidad.horaFin,
    sede: disponibilidad.sede  
  }
};

const deDisponibilidadRest = (disponibilidadRest) => {
  return {
    numero: parseInt(disponibilidadRest.numero),
    mes: parseInt(disponibilidadRest.mes),                // NUEVO
    anio: parseInt(disponibilidadRest.anio),     // NUEVO
    horaInicio: disponibilidadRest.horaInicio,
    horaFin: disponibilidadRest.horaFin,
    sede: disponibilidadRest.sede  
  }
};

export class DisponibilidadesController {
  medicosRepository;

  constructor(medicosRepository) {
    this.medicosRepository = medicosRepository;
  }

  async obtenerDisponibilidades(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId);
      const disponibilidades = await this.medicosRepository.obtenerDisponibilidades(medicoId);
      res.status(200).json(disponibilidades.map(aDisponibilidadRest));
    } catch (error) {
      if (error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message });
      } else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  }

  async obtenerDisponibilidadPorDia(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId);
      const dia = req.params.dia;
      const disponibilidades = await this.medicosRepository.obtenerDisponibilidadPorDia(medicoId, dia);
      res.status(200).json(disponibilidades.map(aDisponibilidadRest));
    } catch (error) {
      if (error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message });
      } else {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" });
      }
    }
  }

  async crearDisponibilidad(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId);
      const medico = await this.medicosRepository.obtenerMedicoPorId(medicoId);
      
      const datosDisponibilidad = deDisponibilidadRest(req.body);
      const idDisponibilidad = medico.disponibilidades.length + 1;
      
      const nuevaDisponibilidad = new DisponibilidadHoraria(
        idDisponibilidad,
        datosDisponibilidad.numero,
        datosDisponibilidad.mes,
        datosDisponibilidad.anio,
        datosDisponibilidad.horaInicio,
        datosDisponibilidad.horaFin,
        datosDisponibilidad.sede
      );

      await this.medicosRepository.agregarDisponibilidad(medicoId, nuevaDisponibilidad);
      
      res.status(201).json(aDisponibilidadRest(nuevaDisponibilidad));
    } catch (error) {
      if (error instanceof MedicoInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof SolapamientoDeDisponibilidades) {
        res.status(409).json({ error: error.message });
      } else if (error instanceof DisponibilidadInvalida) {
        res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        res.status(400).json({ error: error.message });
      }
    }
  }

  async actualizarDisponibilidad(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId);
      const idDisponibilidad = parseInt(req.params.idDisponibilidad);
      const nuevosDatos = deDisponibilidadRest(req.body);

      const disponibilidadActualizada = await this.medicosRepository.actualizarDisponibilidad(
        medicoId,
        idDisponibilidad,
        nuevosDatos
      );

      res.status(200).json(aDisponibilidadRest(disponibilidadActualizada));
    } catch (error) {
      if (error instanceof MedicoInexistente || error instanceof DisponibilidadInexistente) {
        res.status(404).json({ error: error.message });
      } else if (error instanceof SolapamientoDeDisponibilidades) {
        res.status(409).json({ error: error.message });
      } else if (error instanceof DisponibilidadInvalida) {
        res.status(400).json({ error: error.message });
      } else {
        console.error(error);
        res.status(400).json({ error: error.message });
      }
    }
  }

  async eliminarDisponibilidad(req, res) {
    try {
      const medicoId = parseInt(req.params.medicoId);
      const idDisponibilidad = parseInt(req.params.idDisponibilidad);

      await this.medicosRepository.eliminarDisponibilidad(medicoId, idDisponibilidad);

      res.status(200).json({ mensaje: "Disponibilidad eliminada exitosamente" });
    } catch (error) {
      if (error instanceof MedicoInexistente || error instanceof DisponibilidadInexistente) {
        res.status(404).json({ error: error.message });
      } else {
        console.error(error);
        res.status(400).json({ error: error.message });
      }
    }
  }
};
