import express from 'express';
import request from 'supertest';
import { MongoClient } from 'mongodb';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { NotificacionesRepository } from '../server/repositories/notificacionesRepository.js';
import { NotificacionesController } from '../server/controllers/notificacionesController.js';
import { crearRutasNotificaciones } from '../server/routes/notificacionesRoutes.js';
import { Notificacion } from '../server/domain/Notificacion.js';

describe('🧪 Tests de Integración - Módulo Notificaciones', () => {
  let mongoServer;
  let connection;
  let db;
  let repository;
  let controller;
  let app;

  beforeAll(async () => {
    // 1. Levantar la instancia en memoria de MongoDB
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // 2. Inicializar el MongoClient falso apuntando a la BD en memoria
    connection = await MongoClient.connect(mongoUri);
    db = connection.db(); // Obtiene la base de datos de la instancia en memoria

    // 3. Instanciar el Repositorio inyectándole la base de datos de MongoDB en memoria
    repository = new NotificacionesRepository(db);

    // 4. Instanciar el Controlador inyectándole el repositorio
    controller = new NotificacionesController(repository);

    // 5. Crear una instancia limpia de Express y montar las rutas usando el router factory
    app = express();
    app.use(express.json());
    app.use('/notificaciones', crearRutasNotificaciones(controller));
  });

  afterAll(async () => {
    // Apagar la base de datos en memoria y cerrar la conexión
    if (connection) {
      await connection.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  afterEach(async () => {
    // Limpiar la colección 'notificaciones' entre casos de prueba para garantizar aislamiento de datos
    await db.collection('notificaciones').deleteMany({});
  });

  describe('GET /notificaciones/:idUsuario?leidas=true|false', () => {
    test('Escenario Feliz: Debería retornar 200 y el array de notificaciones correctas del usuario', async () => {
      // Se crean notificaciones usando el constructor de dominio
      const notiLeida = new Notificacion(1, 'PACIENTE123', 'MEDICO1', 'Tu turno ha sido confirmado.');
      notiLeida.leida = true;

      const notiNoLeida = new Notificacion(2, 'PACIENTE123', 'MEDICO2', 'Se canceló tu turno con el Dr. Pérez.');
      notiNoLeida.leida = false;

      const notiOtroUsuario = new Notificacion(3, 'PACIENTE999', 'MEDICO1', 'Notificación para otra persona.');
      notiOtroUsuario.leida = false;

      // Se insertan directamente utilizando el repositorio
      await repository.agregarNotificacion(notiLeida);
      await repository.agregarNotificacion(notiNoLeida);
      await repository.agregarNotificacion(notiOtroUsuario);

      // --- CASO A: Obtener no leídas ---
      const responseNoLeidas = await request(app)
        .get('/notificaciones/PACIENTE123')
        .query({ leidas: 'false' });

      expect(responseNoLeidas.status).toBe(200);
      expect(responseNoLeidas.body).toBeInstanceOf(Array);
      expect(responseNoLeidas.body.length).toBe(1);
      expect(responseNoLeidas.body[0].id).toBe(2);
      expect(responseNoLeidas.body[0].leida).toBe(false);
      expect(responseNoLeidas.body[0].destinatario).toBe('PACIENTE123');

      // --- CASO B: Obtener leídas ---
      const responseLeidas = await request(app)
        .get('/notificaciones/PACIENTE123')
        .query({ leidas: 'true' });

      expect(responseLeidas.status).toBe(200);
      expect(responseLeidas.body).toBeInstanceOf(Array);
      expect(responseLeidas.body.length).toBe(1);
      expect(responseLeidas.body[0].id).toBe(1);
      expect(responseLeidas.body[0].leida).toBe(true);
      expect(responseLeidas.body[0].destinatario).toBe('PACIENTE123');
    });

    test('Escenario de Error: Debería retornar 400 si no se envía el query parameter leidas correctamente', async () => {
      // 1. Caso sin query parameter 'leidas'
      const responseSinQuery = await request(app)
        .get('/notificaciones/PACIENTE123');

      expect(responseSinQuery.status).toBe(400);
      expect(responseSinQuery.body).toHaveProperty('error');
      expect(responseSinQuery.body.error).toBe("Debe especificar el parámetro '?leidas=true' o '?leidas=false' en la URL");

      // 2. Caso con un valor inválido para 'leidas'
      const responseQueryInvalido = await request(app)
        .get('/notificaciones/PACIENTE123')
        .query({ leidas: 'no-sé' });

      expect(responseQueryInvalido.status).toBe(400);
      expect(responseQueryInvalido.body).toHaveProperty('error');
      expect(responseQueryInvalido.body.error).toBe("Debe especificar el parámetro '?leidas=true' o '?leidas=false' en la URL");
    });
  });

  describe('PATCH /notificaciones/:idNotificacion', () => {
    test('Escenario Feliz: Debería marcar como leída la notificación, retornar 200 y validar el cambio en BD vía Repositorio', async () => {
      // Se crea e inserta una notificación no leída usando el repositorio
      const notiPendiente = new Notificacion(10, 'PACIENTE123', 'Sistema', 'Actualización de agenda.');
      notiPendiente.leida = false;
      await repository.agregarNotificacion(notiPendiente);

      // Realizar la petición HTTP PATCH para marcar como leída
      const response = await request(app)
        .patch('/notificaciones/10');

      // Aserciones sobre la respuesta HTTP
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('mensaje', 'Notificación marcada como leida');
      expect(response.body.notificacion).toHaveProperty('id', 10);
      expect(response.body.notificacion).toHaveProperty('leida', true);

      // ASERCIÓN DIRECTA EN LA BASE DE DATOS USANDO EL REPOSITORIO (Garantiza persistencia e integridad)
      const notiActualizadaDb = await repository.obtenerNotificacionPorId(10);
      expect(notiActualizadaDb).toBeDefined();
      expect(notiActualizadaDb.leida).toBe(true);
    });

    test('Escenario de Error: Debería retornar 404 si se envía un ID de notificación que no existe', async () => {
      // Realizar la petición HTTP PATCH con un ID inexistente
      const response = await request(app)
        .patch('/notificaciones/9999');

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('No se encontró la notificación con el ID: 9999');
    });
  });
});
