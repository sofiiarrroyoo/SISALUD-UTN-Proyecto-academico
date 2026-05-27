import express from "express"
import { NotificacionesController } from "../controllers/notificacionesController.js"

const router = express.Router()

// GET
router.route('/:idUsuario').get((req, res) => NotificacionesController.obtenerNotificaciones(req, res))
// PATCH
router.route('/:idNotificacion/leer').patch((req, res) => NotificacionesController.marcarComoLeida(req, res))

export default router