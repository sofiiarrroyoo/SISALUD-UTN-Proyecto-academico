import { TurnosController } from "../controllers/turnosController.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js";
import { ServiciosController } from "../controllers/serviciosController.js";


//const DB_NAME = "sweetmedical"
const DB_NAME = process.env.NODE_ENV === 'test' ? "sweetmedical_test" : "sweetmedical";

export const buildAppContext = (DB_CLIENT) => {
  const db = DB_CLIENT.db(DB_NAME)
  const medicosRepository = new MedicosRepository(db);
  const turnosController = new TurnosController(medicosRepository);
  const disponibilidadesController = new DisponibilidadesController(medicosRepository);
  const serviciosController = new ServiciosController(medicosRepository);
  return {
    medicosRepository,
    turnosController,
    disponibilidadesController,
    serviciosController
  };
};
