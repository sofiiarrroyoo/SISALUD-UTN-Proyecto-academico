import express from "express"
import { TurnosController } from "../controllers/turnosController.js"
import swaggerJSDoc from "swagger-jsdoc"

const router = express.Router()

//GET
router.route('/').get((req, res) => TurnosController.verTurnos(req, res))
router.route('/buscar').get((req, res) => TurnosController.buscarTurnos(req, res))

//POST
router.route('/').post((req, res) => TurnosController.crearTurno(req, res))
//PUT
router.route('/pacientes/:pacienteId/turnos/:turnoId/reservar').put((req, res) => TurnosController.reservarTurno(req, res))
router.route('/pacientes/:pacienteId/turnos/:turnoId/cancelar').put((req, res) => TurnosController.cancelarTurnoPaciente(req, res))
router.route('/medicos/:medicoId/turnos/:turnoId/cancelar').put((req, res) => TurnosController.cancelarTurnoMedico(req, res))
//PATCH
router.route('/:turnoId').patch((req, res) => TurnosController.marcarComoRealizado(req, res))
router.route('/pacientes/:pacienteId/turnos/:turnoId/modificar').patch((req, res) => TurnosController.modificarFechaPaciente(req, res))
router.route('/medicos/:medicoId/turnos/:turnoId/modificar').patch((req, res) => TurnosController.modificarFechaMedico(req, res))
router.route('/pacientes/:pacienteId/turnos/:turnoId/aceptarModificacion').patch((req, res) => TurnosController.aceptarCambioFechaPaciente(req, res))
router.route('/medicos/:medicoId/turnos/:turnoId/aceptarModificacion').patch((req, res) => TurnosController.aceptarCambioFechaMedico(req, res))

export default router