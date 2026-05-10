import express from "express"
import turnosRouter from "./turnosRoutes.js"
import pacientesRouter from "./pacientesRoutes.js"
import medicosRouter from "./medicosRoutes.js"
import disponibilidadesRouter from "./disponibilidadesRoutes.js"

const router = express.Router()

router.use('/turnos', turnosRouter)
router.use('/pacientes', pacientesRouter)
router.use('/medicos', medicosRouter)
router.use('/', disponibilidadesRouter)

export default router