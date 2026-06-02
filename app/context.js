import { TurnosController } from "../controllers/turnosController.js";
import { PacientesController } from "../controllers/pacientesController.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";
import { PacientesRepository } from "../repositories/pacientesRepository.js";
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js";
import { ServiciosController } from "../controllers/serviciosController.js";
import { NotificacionesRepository } from "../repositories/notificacionesRepository.js";
import { NotificacionesController } from "../controllers/notificacionesController.js";

const DB_NAME = process.env.NODE_ENV === 'test' ? "sweetmedical_test" : "sweetmedical";

export const buildAppContext = (DB_CLIENT) => {
  const db = DB_CLIENT.db(DB_NAME)

  const pacientesRepository = new PacientesRepository(db);
  const medicosRepository = new MedicosRepository(db, pacientesRepository);
  const notificacionesRepository = new NotificacionesRepository(db);

  const turnosController = new TurnosController(medicosRepository, notificacionesRepository, pacientesRepository);
  const disponibilidadesController = new DisponibilidadesController(medicosRepository);
  const serviciosController = new ServiciosController(medicosRepository);
  const notificacionesController = new NotificacionesController(notificacionesRepository);
  const pacientesController = new PacientesController(pacientesRepository);

  return {
    medicosRepository,
    turnosController,
    disponibilidadesController,
    serviciosController,
    notificacionesRepository,
    notificacionesController,
    pacientesRepository,
    pacientesController
  };
};


/*import { TurnosController } from "../controllers/turnosController.js";
import { PacientesController } from "../controllers/pacientesController.js";
import { MedicosRepository } from "../repositories/medicosRepository.js";

import { PacientesRepository } from "../repositories/pacientesRepository.js";
import { DisponibilidadesController } from "../controllers/disponibilidadesController.js";
import { ServiciosController } from "../controllers/serviciosController.js";
import { NotificacionesRepository } from "../repositories/notificacionesRepository.js";
import { NotificacionesController } from "../controllers/notificacionesController.js";


//const DB_NAME = "sweetmedical"
const DB_NAME = process.env.NODE_ENV === 'test' ? "sweetmedical_test" : "sweetmedical";

export const buildAppContext = (DB_CLIENT) => {

  const db = DB_CLIENT.db(DB_NAME)
  const medicosRepository = new MedicosRepository(db);
  const turnosController = new TurnosController(medicosRepository);
  const serviciosController = new ServiciosController(medicosRepository); 
  const pacientesRepository = new PacientesRepository(db);


  const medicosRepository = new MedicosRepository(db, pacientesRepository);

  const notificacionesRepository = new NotificacionesRepository(db);
  const notificacionesController = new NotificacionesController(notificacionesRepository);
  const turnosController = new TurnosController(medicosRepository, notificacionesRepository, pacientesRepository);
  const pacientesController = new PacientesController(pacientesRepository);

  const disponibilidadesController = new DisponibilidadesController(medicosRepository);
  const serviciosController = new ServiciosController(medicosRepository);
  return {
    medicosRepository,
    turnosController,
    disponibilidadesController,
    serviciosController,
    notificacionesRepository,
    notificacionesController,
    pacientesRepository,
    pacientesController


  };
};*/
