import { TurnosController } from "../controllers/turnosController.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";

const DB_NAME = "sweetmedical"

export const buildAppContext = (DB_CLIENT) => {
  const db = DB_CLIENT.db(DB_NAME)
  const medicosRepository = new MedicosRepository(db);
  const turnosController = new TurnosController(medicosRepository);
  const disponibilidadesController = new DisponibilidadesController(medicosRepository);
  return {
    turnosController,
    disponibilidadesController,
    medicosRepository
  };
};
