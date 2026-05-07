import express from "express"
import turnosRouter from "./turnosRoutes.js"

const router = express.Router()

router.use('/turnos', turnosRouter)

export default router