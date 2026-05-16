import express from "express"
import { TurnosController } from "../controllers/turnosController.js"

const router = express.Router()

router.route('/:pacienteId/turnos').get((req, res) => TurnosController.buscarTurnos(req, res))
router.route('/:pacienteId/turnos/:turnoId/reservar').put((req, res) => TurnosController.reservarTurno(req, res))
router.route('/:pacienteId/turnos/:turnoId/cancelar').put((req, res) => TurnosController.cancelarTurnoPaciente(req, res))
router.route('/:pacienteId/turnos/:turnoId/modificar').patch((req, res) => TurnosController.modificarFechaPaciente(req, res))
router.route('/:pacienteId/turnos/:turnoId/aceptarModificacion').patch((req, res) => TurnosController.aceptarCambioFechaPaciente(req, res))
router.route('/:pacienteId/turnos').get((req,res)=>TurnosController.consultarHistorialPaciente(req,res))

export default router