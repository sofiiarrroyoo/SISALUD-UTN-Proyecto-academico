import { TurnosController } from "../controllers/turnosController.js";
import { PacientesController } from "../controllers/pacientesController.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";
import { PacientesRepository } from "../repositories/pacientesRepository.js";
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js";
import { ServiciosController } from "../controllers/serviciosController.js";

const DB_NAME = "sweetmedical"

export const buildAppContext = (DB_CLIENT) => {
  const db = DB_CLIENT.db(DB_NAME);
  const pacientesRepository = new PacientesRepository(db);
  const medicosRepository = new MedicosRepository(db, pacientesRepository);
  const turnosController = new TurnosController(medicosRepository, pacientesRepository);
  const pacientesController = new PacientesController(pacientesRepository);
  const disponibilidadesController = new DisponibilidadesController(medicosRepository);
  const serviciosController = new ServiciosController(medicosRepository);
  return {
    medicosRepository,
    turnosController,
    disponibilidadesController,
    serviciosController,
    pacientesRepository,
    pacientesController
  };
};
