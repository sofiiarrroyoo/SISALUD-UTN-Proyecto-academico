import express from "express"
import { TurnosController } from "../controllers/turnosController.js"
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js"
const router = express.Router()

router.route('/:medicoId/turnos/:turnoId/cancelar').put((req, res) => TurnosController.cancelarTurnoMedico(req, res))

router.route('/:medicoId/turnos/:turnoId/modificar').patch((req, res) => TurnosController.modificarFechaMedico(req, res))

router.route('/:medicoId/turnos/:turnoId/aceptarModificacion').patch((req, res) => TurnosController.aceptarCambioFechaMedico(req, res))

//Disponibilidades
router.route('/:medicoId/disponibilidades').get((req, res) => DisponibilidadesController.obtenerDisponibilidades(req, res))

router.route('/:medicoId/disponibilidades/dia/:dia').get((req, res) => DisponibilidadesController.obtenerDisponibilidadPorDia(req, res))

router.route('/:medicoId/disponibilidades').post((req, res) => DisponibilidadesController.crearDisponibilidad(req, res))

router.route('/:medicoId/disponibilidades/:idDisponibilidad').put((req, res) => DisponibilidadesController.actualizarDisponibilidad(req, res))

router.route('/:medicoId/disponibilidades/:idDisponibilidad').delete((req, res) => DisponibilidadesController.eliminarDisponibilidad(req, res))
export default router