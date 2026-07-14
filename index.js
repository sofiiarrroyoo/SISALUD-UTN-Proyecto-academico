import express from "express"
import bodyParser from "body-parser"
//import router from "./routes/router.js"
import { configureRoutes } from "./server/app/routes.js"
import swaggerUi from 'swagger-ui-express'
import { readFileSync } from 'fs'
import { parse } from 'yaml' // Importamos parse de yaml
import { conectarDB } from "./server/config/database.js"
import { buildAppContext } from "./server/app/context.js"
import cors from "cors" 

const spec = parse(readFileSync('./docs.yaml', 'utf-8'))
const app = express()

const DB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/sweetmedical";
const DB_CLIENT = await conectarDB(DB_URI)
const appContext = buildAppContext(DB_CLIENT)

await appContext.medicosRepository.asegurarIndices();
app.use(cors());
app.use(bodyParser.json())

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(spec))

app.get("/health", (req, res) => res.json({ status: "ok" }))

configureRoutes(app, appContext)

//app.use('/', router)

const PORT = process.env.PORT || 3000;
export const server = app.listen(3000, () => console.log(`Servidor corriendo en puerto ${PORT}`));
export { app };