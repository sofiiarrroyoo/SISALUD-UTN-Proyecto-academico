//import request from 'supertest';
import { app, server } from '../index.js';
import { MongoClient, ObjectId } from 'mongodb';
import express from 'express';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';


describe('🧪 Tests de Integración - Módulo Turnos', () => {
  let connection;
  let db;
  let medicosCollection;
  let turnosCollection;
  
  // Usamos un ObjectId fijo para poder probar endpoints que requieren ID de turno
  const turnoPruebaId = new ObjectId('60d5ec49f1b2c8b1f8e4e1a1');

  beforeAll(async () => {
    const mongoUri = 'mongodb://localhost:27017'; 
    connection = await MongoClient.connect(mongoUri);
    db = connection.db('sweetmedical_test'); 
    medicosCollection = db.collection('medicos');
    turnosCollection = db.collection('turnos');
    pacientesCollection = db.collection('pacientes');
  });

  beforeEach(async () => {
    //Limpiamos collectiosn
    await medicosCollection.deleteMany({});
    await turnosCollection.deleteMany({});
    await pacientesCollection.deleteMany({});

    await pacientesCollection.insertOne({ id: 1, nombre: "Armando", apellido: "Broja" });

    //Medico de prueba con un espacio libre y uno ocupado
    await medicosCollection.insertOne({
      id: 3,
      nombre: "Juan",
      apellido: "Castro",
      email: "jcastro@ejemplo.com",
      servicios: [{ id: 1, nombre: "Cardiología", tipo: "ESPECIALIDAD", duracionEnMins: 30, costoServicio: 5000 }],
      espaciosAgenda: [
        { id: 1, fecha: "14 de 6 de 2026", hora: "09:30", sede: "Sede Central", ocupado: false }, // Libre para reservar
        { id: 2, fecha: "15 de 6 de 2026", hora: "10:00", sede: "Sede Central", ocupado: true }   // Ocupado para simular turno existente
      ],
      version: 0
    });

    //Turno de prueba ya reservado en la colección de turnos
    await turnosCollection.insertOne({
      _id: turnoPruebaId,
      pacienteId: 1,
      medicoId: 3,
      especialidad: "Cardiología",
      monto: 5000,
      fecha: "15 de 6 de 2026",
      hora: "10:00",
      sede: "Sede Central",
      estadoActual: "RESERVADO",
      historialEstados: []
    });
  });

  afterAll(async () => {
    await connection.close();
    await new Promise(resolve => server.close(resolve));
  });

  // ==============================================
  // TESTS RESERVA DE TURNO (POST /turnos/:turnoId)
  // ==============================================
  describe('Reserva de Turnos', () => {
    test('POST - Escenario Feliz: Debería reservar un espacio libre y crear el turno', async () => {
      const payloadReserva = {
        pacienteId: 1,
        servicioId: 1,
        medicoId: 3,
        espacioId: 1
      };

      const response = await request(app)
        .post('/turnos')
        .send(payloadReserva);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id');
      expect(response.body.estado).toBe('RESERVADO');
      expect(response.body.medico).toContain('Juan Castro');
      
      // Verificamos que el documento realmente se insertó en Mongo
      const turnoEnBD = await turnosCollection.findOne({ medicoId: 3, fecha: "14 de 6 de 2026", hora: "09:30" });
      expect(turnoEnBD).not.toBeNull();
    });

    test('POST - Escenario Error: Debería dar 404 si el espacio no existe en la agenda', async () => {
      const payloadReserva = { pacienteId: 1, servicioId: 1, medicoId: 3, espacioId:1810 };

      const response = await request(app)
        .post('/turnos')
        .send(payloadReserva);

      expect(response.status).toBe(404);
      expect(response.body.error).toContain('no encontrado');
    });

    test('POST - Escenario Error: Debería dar 400 si se intenta reservar un espacio ya ocupado', async () => {
      const payloadReserva = { pacienteId: 1, servicioId: 1, medicoId: 3, espacioId:2 };

      const response = await request(app)
        .post('/turnos') // El espacio 2 lo insertamos como ocupado: true
        .send(payloadReserva);

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('ya está ocupado');
    });
  });

  // ====================================================
  // TESTS CANCELACIÓN DE TURNO (DELETE /turnos/:turnoId)
  // ====================================================
  describe('Cancelación de Turnos', () => {
    test('DELETE - Escenario Feliz: Debería cancelar el turno y borrarlo de MongoDB', async () => {
      const payloadCancelacion = {
        rol: "PACIENTE",
        usuarioId: 1,
        medicoId: 3,
        motivo: "Me enfermé"
      };

      const response = await request(app)
        .delete(`/turnos/${turnoPruebaId.toString()}`)
        .send(payloadCancelacion);

      expect(response.status).toBe(200);
      expect(response.body.mensaje).toContain('cancelado exitosamente');

      // Verificar que se borró de MongoDB
      const turnoBorrado = await turnosCollection.findOne({ _id: turnoPruebaId });
      expect(turnoBorrado).toBeNull();
    });

    test('DELETE - Escenario Error: Debería dar 400 si otro paciente intenta cancelar el turno', async () => {
      const payloadCancelacion = {
        rol: "PACIENTE",
        usuarioId: 99, // Otro paciente
        medicoId: 3,
        motivo: "Intento de hackeo"
      };

      const response = await request(app)
        .delete(`/turnos/${turnoPruebaId.toString()}`)
        .send(payloadCancelacion);

      expect(response.status).toBe(404);
      expect(response.body.error).toContain('El Paciente con id: 99 no existe');
    });
  });

  // ==================================================
  // TESTS MODIFICACIÓN DE FECHA (PUT /turnos/:turnoId)
  // ==================================================
  describe('Modificación de Fechas', () => {
    test('PUT - Escenario Feliz: Debería solicitar una nueva fecha correctamente', async () => {
      const payloadSolicitud = {
        rol: "PACIENTE",
        usuarioId: 1,
        medicoId: 3,
        nuevaFecha: "20 de 6 de 2026"
      };

      const response = await request(app)
        .put(`/turnos/${turnoPruebaId.toString()}`)
        .send(payloadSolicitud);

      expect(response.status).toBe(200);
      
      // Verificar que se impactó la propiedad posibleFecha en Mongo
      const turnoActualizado = await turnosCollection.findOne({ _id: turnoPruebaId });
      expect(turnoActualizado.posibleFecha).toBe("20 de 6 de 2026");
    });

    test('PUT - Escenario Feliz: Debería aceptar la modificación de fecha', async () => {
      // Primero inyectamos una posible fecha directamente en Mongo para la prueba
      await turnosCollection.updateOne(
        { _id: turnoPruebaId },
        { $set: { posibleFecha: "14 de 6 de 2026" } } // El espacio 1 que dejamos libre
      );

      const payloadAceptar = {
        rol: "MEDICO",
        usuarioId: 3, // El médico lo aprueba
        medicoId: 3,
        estado: "CONFIRMADO"
      };

      const response = await request(app)
        .put(`/turnos/${turnoPruebaId.toString()}`)
        .send(payloadAceptar);

      expect(response.status).toBe(200);
      
      // Verificamos que la fecha principal cambió y posibleFecha se limpió
      const turnoConfirmado = await turnosCollection.findOne({ _id: turnoPruebaId });
      expect(turnoConfirmado.fecha).toBe("14 de 6 de 2026");
    });
  });

  //TEST DE CONCURRENCIA
  describe('Prueba de Concurrencia Extrema', () => {
    test('Debería procesar 15 solicitudes simultáneas: 1 exitosa (200) y 14 rechazadas (409)', async () => {
      const payloadReserva = {
        pacienteId: 1,
        servicioId: 1,
        medicoId: 3,
        espacioId:1
      };
      
      //Armo 18 solicitudes :o
      const promesas = Array.from({ length: 18 }, () => {
        return request(app)
          .post('/turnos') 
          .send(payloadReserva);
      });

      const respuestas = await Promise.all(promesas);

      const exitosos = respuestas.filter(r => r.status === 200);
      const enConflicto = respuestas.filter(r => r.status === 409);

      console.log(`Resultados del test de condicion carrera: ${exitosos.length} exitos, ${enConflicto.length} rechazados por carrera.`);
      
      expect(exitosos.length).toBe(1);      // Estrictamente UN paciente debió ganar el turno
      expect(enConflicto.length).toBe(17);   // Los otros 17 debieron recibir el error 409
    });
  });
});