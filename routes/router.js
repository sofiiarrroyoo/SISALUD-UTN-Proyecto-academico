import express from "express"
import turnosRouter from "./turnosRoutes.js"
import notificacionesRoutes from "./notificacionesRoutes.js"
import pacientesRouter from "./pacientesRoutes.js"
import medicosRouter from "./medicosRoutes.js"
import serviciosRouter from "./serviciosRoutes.js"

const router = express.Router()

router.use('/turnos', turnosRouter)
router.use('/notificaciones', notificacionesRoutes);
router.use('/pacientes', pacientesRouter)
router.use('/medicos', medicosRouter)
router.use('/medicos', serviciosRouter)

export default router