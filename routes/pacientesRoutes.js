import express from "express"
import { TurnosController } from "../controllers/turnosController.js"

const router = express.Router()

router.route('/:pacienteId/turnos').get((req,res)=>TurnosController.consultarHistorialPaciente(req,res))

export default router