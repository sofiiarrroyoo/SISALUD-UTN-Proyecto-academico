import express from "express"
import bodyParser from "body-parser"
import router from "./routes/router.js"
import swaggerUi from 'swagger-ui-express'
import { readFileSync } from 'fs'
import { parse } from 'yaml' // Importamos parse de yaml
import { conectarDB } from "./config/database.js"

await conectarDB()

const spec = parse(readFileSync('./docs.yaml', 'utf-8'))

const app = express()

app.use(bodyParser.json())

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec))

app.get("/health", (req, res) => res.json({ status: "ok" }))

app.use('/', router)

app.listen(3000, () => console.log("Servidor corriendo en puerto 3000"))