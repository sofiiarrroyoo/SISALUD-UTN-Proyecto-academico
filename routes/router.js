import express from "express"
import turnosRouter from "./turnosRoutes.js"
import disponibilidadesRouter from "./disponibilidadesRoutes.js"

const router = express.Router()

router.use('/turnos', turnosRouter)
router.use('/', disponibilidadesRouter)

export default router