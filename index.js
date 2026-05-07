/*import express from "express"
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
app.get("/turnos/buscar", TurnosController.buscarTurnos)

app.put("/pacientes/:pacienteId/turnos/:turnoId/reservar", TurnosController.reservarTurno); //es como que "actualizo el turno"
app.put("/pacientes/:pacienteId/turnos/:turnoId/cancelar", TurnosController.cancelarTurnoPaciente);
app.put("/medicos/:medicoId/turnos/:turnoId/cancelar", TurnosController.cancelarTurnoMedico);

app.patch("/turnos/:turnoId", TurnosController.marcarComoRealizado);

//Modificar fecha
app.patch("/pacientes/:pacienteId/turnos/:turnoId/modificar", TurnosController.modificarFechaPaciente); //solo le cambio el campo fecha
app.patch("/medicos/:medicoId/turnos/:turnoId/modificar", TurnosController.modificarFechaMedico);

app.patch("/pacientes/:pacienteId/turnos/:turnoId/aceptarModificacion", TurnosController.aceptarCambioFechaPaciente); //solo le cambio el campo fecha
app.patch("/medicos/:medicoId/turnos/:turnoId/aceptarModificacion", TurnosController.aceptarCambioFechaMedico);

app.listen(3000, () => {
    console.log("Servidor corriendo en puerto 3000")
})*/

import express from "express"
import bodyParser from "body-parser"
import router from "./routes/router.js"

const app = express()

app.use(bodyParser.json())

app.get("/health", (req, res) => res.json({ status: "ok" }))

app.use('/', router)

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"))