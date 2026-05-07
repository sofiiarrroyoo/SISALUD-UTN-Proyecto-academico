import express from "express"
import { TurnosController } from "./controllers/turnosController.js"

import bodyParser from "body-parser";
import swaggerUi from 'swagger-ui-express'
import { readFileSync } from 'fs'
import { parse } from 'yaml'


const app = express()

app.use(bodyParser.json())

app.get("/health", (req, res) => {
    res.json({ status: "ok" })
})

app.post("/turnos", TurnosController.crearTurno)
app.get("/turnos", TurnosController.verTurnos)


app.listen(3000, () => {
    console.log("Servidor corriendo en puerto 3000")
})