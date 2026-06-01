import express from "express"

export const crearRutasNotificaciones = (notificacionesController) => {
    const router = express.Router()
    // GET
    router.route('/:idUsuario').get((req, res) => { notificacionesController.obtenerNotificaciones(req, res) })
    // PATCH
    router.route('/:idNotificacion/leer').patch((req, res) => { notificacionesController.marcarComoLeida(req, res) })

    return router
}