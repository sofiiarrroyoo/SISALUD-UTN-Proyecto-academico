import express from "express"
import { ServiciosController } from "../controllers/serviciosController.js"

const router = express.Router()

router.route('/:medicoId/servicios').get((req, res) => ServiciosController.listarServicios(req, res))
router.route('/:medicoId/servicios/:servicioId').get((req, res) => ServiciosController.obtenerServicio(req, res))
router.route('/:medicoId/servicios').post((req, res) => ServiciosController.crearServicio(req, res))
router.route('/:medicoId/servicios/:servicioId').put((req, res) => ServiciosController.actualizarServicio(req, res))
router.route('/:medicoId/servicios/:servicioId').delete((req, res) => ServiciosController.eliminarServicio(req, res))

export default router