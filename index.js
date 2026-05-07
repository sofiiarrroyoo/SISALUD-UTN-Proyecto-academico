import express from "express"
import bodyParser from "body-parser"
import router from "./routes/router.js"
import swaggerUi from 'swagger-ui-express'
import { readFileSync } from 'fs'

const swaggerFile = JSON.parse(readFileSync('./swagger-output.json'))

const app = express()

app.use(bodyParser.json())
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerFile))

app.get("/health", (req, res) => res.json({ status: "ok" }))

app.use('/', router)

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"))