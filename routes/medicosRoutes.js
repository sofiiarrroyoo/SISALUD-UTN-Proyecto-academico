import express from "express"
import { TurnosController } from "../controllers/turnosController.js"
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js"
const router = express.Router()

//reemplazo rutaxx
//router.route('/:medicoId/turnos/generar').post((req, res) => TurnosController.generarTurnos(req, res))
router.route('/turnos').post((req, res) => TurnosController.generarTurnos(req, res))

router.route('/:medicoId/turnos/:turnoId/cancelar').put((req, res) => TurnosController.cancelarTurnoMedico(req, res))

router.route('/:medicoId/turnos/:turnoId/modificar').patch((req, res) => TurnosController.modificarFechaMedico(req, res))

router.route('/:medicoId/turnos/:turnoId/aceptarModificacion').patch((req, res) => TurnosController.aceptarCambioFechaMedico(req, res))

//Disponibilidades
router.route('/:medicoId/disponibilidades').get((req, res) => DisponibilidadesController.obtenerDisponibilidades(req, res))

router.route('/:medicoId/disponibilidades/dia/:dia').get((req, res) => DisponibilidadesController.obtenerDisponibilidadPorDia(req, res))

router.route('/:medicoId/disponibilidades').post((req, res) => DisponibilidadesController.crearDisponibilidad(req, res))

router.route('/:medicoId/disponibilidades/:idDisponibilidad').put((req, res) => DisponibilidadesController.actualizarDisponibilidad(req, res))

router.route('/:medicoId/disponibilidades/:idDisponibilidad').delete((req, res) => DisponibilidadesController.eliminarDisponibilidad(req, res))

//Servicios
import { ServiciosController } from "../controllers/serviciosController.js"

router.route('/:medicoId/servicios').get((req, res) => ServiciosController.listarServicios(req, res))

router.route('/:medicoId/servicios/:servicioId').get((req, res) => ServiciosController.obtenerServicio(req, res))

router.route('/:medicoId/servicios').post((req, res) => ServiciosController.crearServicio(req, res))

router.route('/:medicoId/servicios/:servicioId').put((req, res) => ServiciosController.actualizarServicio(req, res))

router.route('/:medicoId/servicios/:servicioId').delete((req, res) => ServiciosController.eliminarServicio(req, res))

export default router