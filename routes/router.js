import express from "express"
import turnosRouter from "./turnosRoutes.js"
import notificacionesRoutes from "./notificacionesRoutes.js"

const router = express.Router()

router.use('/turnos', turnosRouter)
router.use('/notificaciones', notificacionesRoutes);

export default router