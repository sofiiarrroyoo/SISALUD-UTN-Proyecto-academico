import { TurnosController } from "../controllers/turnosController.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js";
import { ServiciosController } from "../controllers/serviciosController.js";
import { NotificacionesRepository } from "../repositories/notificacionesRepository.js";
import { NotificacionesController } from "../controllers/notificacionesController.js";

const DB_NAME = "sweetmedical"

export const buildAppContext = (DB_CLIENT) => {
  const db = DB_CLIENT.db(DB_NAME)
  const medicosRepository = new MedicosRepository(db);
  const notificacionesRepository = new NotificacionesRepository(db);
  const notificacionesController = new NotificacionesController(notificacionesRepository);
  const turnosController = new TurnosController(medicosRepository, notificacionesRepository);
  const disponibilidadesController = new DisponibilidadesController(medicosRepository);
  const serviciosController = new ServiciosController(medicosRepository);
  return {
    medicosRepository,
    turnosController,
    disponibilidadesController,
    serviciosController,
    notificacionesRepository,
    notificacionesController
  };
};
