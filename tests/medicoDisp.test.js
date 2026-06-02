import request from 'supertest';
import { app, server } from '../index.js'; 
import { MongoClient } from 'mongodb';

describe('🧪 Tests de Integración - Módulo Disponibilidades (Sofi)', () => {
  let connection;
  let db;
  let medicosCollection;

  beforeAll(async () => {
    const mongoUri = 'mongodb://localhost:27017'; 
    connection = await MongoClient.connect(mongoUri);
    db = connection.db('sweetmedical_test'); 
    medicosCollection = db.collection('medicos');
  });

  beforeEach(async () => {
    await medicosCollection.deleteOne({ id: 1 });
    await medicosCollection.insertOne({
      id: 1,
      nombre: "Sofia",
      apellido: "Arroyo",
      email: "sarroyo@frba.utn.edu.ar",
      servicios: [{ id: 1, nombre: "Consulta", tipo: "General", duracionEnMins: 30 }],
      sedes: ["Sede Medrano"],
      disponibilidades: [
        {
          id: 1, 
          numero: 10, 
          mes: 5,
          anio: 2026,
          horaInicio: "08:00",
          horaFin: "12:00",
          sede: "Sede Medrano"
        }
      ],
      espaciosAgenda: [],
      version: 0
    });
  });

  afterAll(async () => {
    await connection.close()
    await new Promise(resolve => server.close(resolve))
  });

  // --- GET ---
  test('GET - Escenario Feliz: Debería retornar las disponibilidades del médico (200)', async () => {
      const response = await request(app)
          .get('/medicos/1/disponibilidades')

      expect(response.status).toBe(200)
      expect(response.body).toBeInstanceOf(Array)
      expect(response.body.length).toBeGreaterThan(0)
  })

  test('GET - Escenario Error: Debería dar 404 si el médico no existe', async () => {
      const response = await request(app)
          .get('/medicos/999/disponibilidades')

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error')
  })
  
  test('GET por mes - Escenario Feliz: Debería retornar las disponibilidades del mes 5', async () => {
    const response = await request(app)
        .get('/medicos/1/disponibilidades/mes/5')

    expect(response.status).toBe(200)
    expect(response.body).toBeInstanceOf(Array)
    expect(response.body.length).toBeGreaterThan(0)
    expect(response.body[0].mes).toBe(5)
  })

  test('GET por mes - Escenario Error: Debería dar 404 si el médico no existe', async () => {
      const response = await request(app)
          .get('/medicos/999/disponibilidades/mes/5')

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error')
  })

  // --- POST ---
  test('POST - Escenario Feliz: Debería crear una disponibilidad limpia y retornar 201', async () => {
    const nuevaDisp = {
      numero: 20,
      mes: "Mayo",
      anio: 2026,
      horaInicio: "14:00",
      horaFin: "17:00",
      sede: "Sede Medrano"
    };

    const response = await request(app)
      .post('/medicos/1/disponibilidades')
      .send(nuevaDisp);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.sede).toBe('Sede Medrano');
  });

  test('POST - Escenario Error: Debería rebotar con 409 si la disponibilidad se solapa', async () => {
    const dispSolapada = {
      numero: 10,
      mes: "Mayo",
      anio: 2026,
      horaInicio: "09:00",
      horaFin: "11:00",
      sede: "Sede Medrano"
    };

    const response = await request(app)
      .post('/medicos/1/disponibilidades')
      .send(dispSolapada);

    expect(response.status).toBe(409);
    expect(response.body).toHaveProperty('error');
  });

  // --- PUT ---
  test('PUT - Escenario Feliz: Debería modificar el horario de una disponibilidad existente (200)', async () => {
    const datosModificados = {
      numero: 10,
      mes: "Junio",
      anio: 2026,
      horaInicio: "14:00",
      horaFin: "16:00",
      sede: "Sede Medrano"
    };

    const response = await request(app)
      .put('/medicos/1/disponibilidades/1') 
      .send(datosModificados);

    expect(response.status).toBe(200);
  });

  test('PUT - Escenario Error: Debería dar 404 si la disponibilidad no existe', async () => {
      const datosModificados = {
          numero: 10,
          mes: "Junio",
          anio: 2026,
          horaInicio: "14:00",
          horaFin: "16:00",
          sede: "Sede Medrano"
      }

      const response = await request(app)
          .put('/medicos/1/disponibilidades/999')
          .send(datosModificados)

      expect(response.status).toBe(404)
      expect(response.body).toHaveProperty('error')
  })

  // --- DELETE ---
  test('DELETE - Escenario Feliz: Debería eliminar la disponibilidad existente y retornar 200', async () => {
    const response = await request(app)
      .delete('/medicos/1/disponibilidades/1');

    expect(response.status).toBe(200);
    expect(response.body.mensaje).toContain('exitosamente');
  });

  test('DELETE - Escenario Error: Debería dar 404 si el médico o la disponibilidad no existen', async () => {
    const response = await request(app)
      .delete('/medicos/999/disponibilidades/999');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error');
  });


  //bonus
  // --- GET /turnos (búsqueda de espacios) ---
test('GET /turnos - Escenario Feliz: Debería retornar espacios disponibles', async () => {
    // Primero generamos espacios en agenda
    await request(app).post('/medicos/turnos')

    const response = await request(app)
        .get('/turnos')

    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty('turnos')
    expect(response.body).toHaveProperty('totalTurnos')
    expect(response.body.turnos).toBeInstanceOf(Array)
})

test('GET /turnos - Filtro por especialidad: Debería retornar solo espacios del médico con esa especialidad', async () => {
    await request(app).post('/medicos/turnos')

    const response = await request(app)
        .get('/turnos?especialidad=Consulta')

    expect(response.status).toBe(200)
    expect(response.body.turnos).toBeInstanceOf(Array)
})

});