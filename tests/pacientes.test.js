import request from 'supertest';
import { app, server } from '../index.js';
import { MongoClient } from 'mongodb';

describe('🧪 Tests de Pacientes', () => {
  let connection;
  let db;
  let pacientesCollection;
  let medicosCollection;
  let turnosCollection;
  let planesCollection;

  beforeAll(async () => {
    const mongoUri = 'mongodb://localhost:27017';
    connection = await MongoClient.connect(mongoUri);
    db = connection.db('sweetmedical_test');
    pacientesCollection = db.collection('pacientes');
    medicosCollection = db.collection('medicos');
    turnosCollection = db.collection('turnos');
    planesCollection = db.collection('planes');
  });

  beforeEach(async () => {
    await pacientesCollection.deleteMany({});
    await medicosCollection.deleteMany({});
    await turnosCollection.deleteMany({});
    await planesCollection.deleteMany({});

    await planesCollection.insertOne({
      id: 1,
      nombre: 'Plan 1',
      obraSocial: 'OSDE',
      coberturas: [
        { especialidad: 'Cardiologia', tipoCobertura: { totalCubierto: 50 } }
      ]
    });

    await medicosCollection.insertOne({
      id: 1,
      nombre: 'Julio',
      apellido: 'Gonzalez',
      email: 'julio@ejemplo.com',
      servicios: [
        { id: 1, nombre: 'Cardiologia', tipo: 'General', duracionEnMins: 30, costoServicio: 100 }
      ],
      sedes: ['Sede Central'],
      disponibilidades: [],
      espaciosAgenda: []
    });

    await pacientesCollection.insertOne({
      id: 1,
      nombre: 'Mariana',
      apellido: 'Lopez',
      email: 'mariana@ejemplo.com',
      planId: 1
    });
  });

  afterAll(async () => {
    await connection.close();
    await new Promise((resolve) => server.close(resolve));
  });
  
  // --- GET LISTA PACIENTES ---
  test('GET /pacientes - Escenario Feliz: debe listar los pacientes registrados', async () => {
    await pacientesCollection.insertOne({
      id: 2,
      nombre: 'Jorge',
      apellido: 'Diaz',
      email: 'jorge@ejemplo.com'
    });

    const response = await request(app).get('/pacientes');

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBeGreaterThanOrEqual(2);
  });

  test('GET /pacientes - Escenario Triste: debe retornar una lista vacía si no hay pacientes', async () => {
    await pacientesCollection.deleteMany({});

    const response = await request(app).get('/pacientes');

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBe(0);
  });

  //--- GET HISTORIAL PACIENTE ---
  test('GET /pacientes/1/turnos - Escenario Feliz: debe retornar el historial con costoFinal y cobertura', async () => {
    await turnosCollection.insertOne({
      pacienteId: 1,
      medicoId: 1,
      especialidad: 'Cardiologia',
      monto: 100,
      fecha: '2026-06-15',
      hora: '10:00',
      sede: 'Sede Central',
      estadoActual: 'RESERVADO',
      posibleFecha: null,
      historialEstados: []
    });

    const response = await request(app).get('/pacientes/1/turnos');

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBe(1);
    expect(response.body[0]).toHaveProperty('cobertura');
    expect(response.body[0]).toHaveProperty('costoFinal');
    expect(response.body[0].costoFinal).toBe(50);
  });

  test('GET /pacientes/999/turnos - Escenario Triste: debe devolver 404 si el paciente no existe', async () => {
    const response = await request(app).get('/pacientes/999/turnos');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error');
  });

  //--- POST AGREGAR PACIENTES ---
  test('POST /pacientes - Escenario Feliz: debe crear un paciente y retornar 201', async () => {
    const nuevoPaciente = {
      nombre: 'Lucia',
      apellido: 'Fernandez',
      email: 'lucia@ejemplo.com',
      planId: 1
    };

    const response = await request(app).post('/pacientes').send(nuevoPaciente);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.nombre).toBe('Lucia');
    expect(response.body.email).toBe('lucia@ejemplo.com');
  });

  test('POST /pacientes - Escenario Triste: debe devolver 400 si faltan datos obligatorios', async () => {
    const pacienteInvalido = {
      apellido: 'Fernandez',
      email: 'lucia@ejemplo.com'
    };

    const response = await request(app).post('/pacientes').send(pacienteInvalido);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error');
  });

  //--- PUT MODIFICAR PACIENTE ---
  test('PUT /pacientes/:pacienteId - Escenario Feliz: debe modificar un paciente existente', async () => {
    const datosActualizados = {
      email: 'mariana.nuevo@ejemplo.com'
    };

    const response = await request(app)
      .put('/pacientes/1')
      .send(datosActualizados);

    expect(response.status).toBe(200);
    expect(response.body.email).toBe('mariana.nuevo@ejemplo.com');

    const pacienteEnDb = await pacientesCollection.findOne({ id: 1 });
    expect(pacienteEnDb.email).toBe('mariana.nuevo@ejemplo.com');
  });

  test('PUT /pacientes/:pacienteId - Escenario Triste: debe devolver 404 si el paciente no existe', async () => {
    const response = await request(app)
      .put('/pacientes/999')
      .send({ email: 'noexiste@ejemplo.com' });

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error');
  });

  //--- DELETE ELIMINAR PACIENTE ---
  test('DELETE /pacientes/:pacienteId - Escenario Feliz: debe eliminar un paciente existente', async () => {
    const response = await request(app).delete('/pacientes/1');

    expect(response.status).toBe(200);
    expect(response.body.mensaje).toMatch(/exitosamente/i);

    const pacienteEnDb = await pacientesCollection.findOne({ id: 1 });
    expect(pacienteEnDb).toBeNull();
  });

  test('DELETE /pacientes/:pacienteId - Escenario Triste: debe devolver 404 si no existe el paciente', async () => {
    const response = await request(app).delete('/pacientes/999');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error');
  });

});
