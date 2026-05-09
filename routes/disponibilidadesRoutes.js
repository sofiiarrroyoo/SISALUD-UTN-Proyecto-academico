import express from "express"
import {DisponibilidadesController} from "../controllers/disponibilidadesController.js"

const router = express.Router()

// GET
// obtener todas las disponibilidades de un medico
router.route('/medicos/:medicoId/disponibilidades').get((req, res) => DisponibilidadesController.obtenerDisponibilidades(req, res))

// obtener disponibilidades por dia especifico
router.route('/medicos/:medicoId/disponibilidades/dia/:dia').get((req, res) => DisponibilidadesController.obtenerDisponibilidadPorDia(req, res))

// POST
// crear nueva disponibilidad
router.route('/medicos/:medicoId/disponibilidades').post((req, res) => DisponibilidadesController.crearDisponibilidad(req, res))

// PUT
// actualizar disponibilidad
router.route('/medicos/:medicoId/disponibilidades/:idDisponibilidad').put((req, res) => DisponibilidadesController.actualizarDisponibilidad(req, res))

// DELETE
// eliminar disponibilidad
router.route('/medicos/:medicoId/disponibilidades/:idDisponibilidad').delete((req, res) => DisponibilidadesController.eliminarDisponibilidad(req, res))

export default router
