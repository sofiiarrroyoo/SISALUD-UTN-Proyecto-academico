import request from 'supertest';
import { app } from '../index.js'; 
import { MongoClient } from 'mongodb';

describe('🧪 Tests de Integración - Módulo Disponibilidades (Sofi)', () => {
  let connection;
  let db;
  let medicosCollection;

  beforeAll(async () => {
    const mongoUri = 'mongodb://localhost:27017'; 
    connection = await MongoClient.connect(mongoUri);
    
    db = connection.db('sweetmedical'); 
    medicosCollection = db.collection('medicos');
  });

  afterAll(async () => {
    await connection.close();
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
          mes: 6,    // Junio
          anio: 2026,
          horaInicio: "08:00",
          horaFin: "12:00",
          sede: "Sede Medrano"
        }
      ],
      espaciosAgenda: []
    });
  });



  // --- POST ---
  test('POST - Escenario Feliz: Debería crear una disponibilidad limpia y retornar 201', async () => {
    const nuevaDisp = {
      numero: 20, // Día 20 (No se solapa con el día 10 que está en la BD)
      mes: "Junio",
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
      numero: 10, // Mismo día 10 que ya existe en la BD
      mes: "Junio",
      anio: 2026,
      horaInicio: "09:00", // Se pisa con el rango de 08:00 a 12:00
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
      horaInicio: "14:00", // La movemos a la tarde
      horaFin: "16:00",
      sede: "Sede Medrano"
    };

    const response = await request(app)
      .put('/medicos/1/disponibilidades/1') 
      .send(datosModificados);

    expect(response.status).toBe(200);
  });


  // --- DELETE ---
  test('DELETE - Escenario Feliz: Debería eliminar la disponibilidad existente y retornar 200', async () => {
    const response = await request(app)
      .delete('/medicos/1/disponibilidades/1'); // Borra la disponibilidad ID 1

    expect(response.status).toBe(200);
    expect(response.body.mensaje).toContain('exitosamente');
  });

  test('DELETE - Escenario Error: Debería dar 404 si el médico o la disponibilidad no existen', async () => {
    const response = await request(app)
      .delete('/medicos/999/disponibilidades/999'); // IDs  inexistentes

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error');
  });

});