import express from "express"
import { TurnosController } from "../controllers/turnosController.js"

export const router = express.Router()

//GET
//unifico en esta ruta
router.route('/').get((req, res) => TurnosController.buscarTurnos(req, res))
router.route('/debug').get((req, res) => TurnosController.verTurnos(req, res))
router.route('/:turnoId').get((req, res) => TurnosController.verTurno(req, res))

//router.route('/buscar').get((req, res) => TurnosController.buscarTurnos(req, res))

//POST
router.route('/').post((req, res) => TurnosController.crearTurno(req, res))
router.route('/:turnoId').post((req,res)=> TurnosController.reservarTurno(req,res))

//PATCH
router.route('/:turnoId').patch((req, res) => TurnosController.marcarComoRealizado(req, res))

//PUT
router.route('/:turnoId').put((req, res) => {
    if (req.body.nuevaFecha) {
        return TurnosController.solicitarModificacionFecha(req, res);
    }
    if (req.body.estado === 'CONFIRMADO') {
        return TurnosController.aceptarModificacionFecha(req, res);
    }
    
    return res.status(400).json({ error: "Petición PUT mal formada" });
})

//DELETE (medio raro, lo pense porque es como un "borrado" de cierta forma)
router.route('/:turnoId').delete((req, res) => TurnosController.cancelarTurno(req, res))

export default router