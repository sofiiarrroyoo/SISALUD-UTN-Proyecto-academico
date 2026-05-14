import express from "express"
import { TurnosController } from "../controllers/turnosController.js"

export const router = express.Router()

//GET
//unifico en esta ruta
router.route('/').get((req, res) => TurnosController.buscarTurnos(req, res))
//router.route('/').get((req, res) => TurnosController.verTurnos(req, res))
//router.route('/buscar').get((req, res) => TurnosController.buscarTurnos(req, res))
router.route('/:turnoId').get((req, res) => TurnosController.verTurno(req, res))


//POST
router.route('/').post((req, res) => TurnosController.crearTurno(req, res))

//PATCH
router.route('/:turnoId').patch((req, res) => TurnosController.marcarComoRealizado(req, res))


export default router