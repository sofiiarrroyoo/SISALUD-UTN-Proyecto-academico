
import { TurnosRepository } from "../repositories/TurnosRepository.js";
import { TurnoInexistente, TurnoInvalido } from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";


const aTurnoRest = (datosDelTurno) => {
  return {
    id: datosDelTurno.id,
    fecha: datosDelTurno.fecha,
    hora: datosDelTurno.hora,
    especialidad: datosDelTurno.especialidad,
  }
};

const deTurnoRest = (turnoRest) => {
  return {
    fecha: turnoRest.fecha,
    hora: turnoRest.hora,
    monto: turnoRest.monto,
    especialidad: turnoRest.especialidad,
  }
};

export const TurnosController = {

  crearTurno(req, res){
    try{
      const turno = TurnosRepository.agregarTurno(new Turno(deTurnoRest(req.body)))
      res.status(201).json(aTurnoRest(turno))
    } catch(error){
      console.error(error)
      if(error instanceof TurnoInvalido){
        res.status(400).json({
          error: error.message,
        })
      }
    }
  },

  verTurnos(req, res) {
    res.status(200).json(TurnosRepository.listar().map(aTurnoRest))
  },

  verTurno(req, res) {
    try{
      res.status(200).json(aTurnoRest(TurnosRepository.obtenerTurnoPorId(parseInt(req.params.id))))
    } catch (error) {
      if(error instanceof TurnoInexistente){
        res.status(404).json({
          error: error.message,
        })
      }
    }
  },

  actualizarTurno(req, res){
    try{
      const turnoId = parseInt(req.params.id);
      const actualizaciones = deTurnoRest(req.body)
      Turno.validarParametros(actualizaciones)
      const turnoActualizado =  TurnosRepository.obtenerTurnoPorId(turnoId)
      turnoActualizado.nombre = actualizaciones.nombre
      turnoActualizado.categoria = actualizaciones.categoria
      turnoActualizado.precio = actualizaciones.precio
      res.status(200).json(aTurnoRest(turnoActualizado))
    } catch(error){
      console.error(error)
      if(error instanceof TurnoInvalido){
        res.status(400).json({
          error: error.message,
        })
      } else if(error instanceof TurnoInexistente){
        res.status(404).json({
          error: error.message,
        })
      }
    }
  },
}
