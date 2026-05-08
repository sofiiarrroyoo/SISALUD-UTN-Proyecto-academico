import express from "express"
import { NotificacionesController } from "../controllers/notificacionesController.js"

const router = express.Router()

// GET
router.route('/no-leidas/:idUsuario').get((req, res) => NotificacionesController.obtenerNoLeidas(req, res))
router.route('/leidas/:idUsuario').get((req, res) => NotificacionesController.obtenerLeidas(req, res))
// PATCH
router.route('/:idNotificacion/leer').patch((req, res) => NotificacionesController.marcarComoLeida(req, res))

export default router