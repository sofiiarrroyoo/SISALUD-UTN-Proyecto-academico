import express from "express"
import turnosRouter from "./turnosRoutes.js"
// import notificacionesRoutes from "./notificacionesRoutes.js"
import pacientesRouter from "./pacientesRoutes.js"
import medicosRouter from "./medicosRoutes.js"


const router = express.Router()

router.use('/turnos', turnosRouter)
// router.use('/notificaciones', notificacionesRoutes);
router.use('/pacientes', pacientesRouter)
router.use('/medicos', medicosRouter)


export default router