import express from "express"
import { TurnosController } from "../controllers/turnosController.js"

const router = express.Router()

router.route('/:medicoId/turnos/:turnoId/cancelar').put((req, res) => TurnosController.cancelarTurnoMedico(req, res))

router.route('/:medicoId/turnos/:turnoId/modificar').patch((req, res) => TurnosController.modificarFechaMedico(req, res))

router.route('/:medicoId/turnos/:turnoId/aceptarModificacion').patch((req, res) => TurnosController.aceptarCambioFechaMedico(req, res))

export default router