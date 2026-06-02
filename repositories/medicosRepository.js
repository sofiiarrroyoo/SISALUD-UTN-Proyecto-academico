import {remove} from "lodash-es";
import {MedicoInexistente} from "../excepciones/excepcionesMedicos.js";
import { Medico } from "../domain/Medico.js";
import { Servicio } from "../domain/Servicio.js";
import {TurnoInexistente} from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";
import { Estado } from "../domain/EstadoTurno.js"
import { PacientesRepository } from "./pacientesRepository.js";
import { DisponibilidadHoraria } from "../domain/DisponibilidadHoraria.js";
import { EspacioEnAgenda } from "../domain/EspacioAgenda.js";
import { ServicioInexistente, ServicioYaExistente } from "../excepciones/excepcionesServicios.js";
import { DisponibilidadHoraria } from "../domain/DisponibilidadHoraria.js";
import { ObjectId } from "mongodb";
import { EspacioEnAgenda } from "../domain/EspacioAgenda.js";

export const medicoPrueba = new Medico(1, "Juan", "Castro", "juan@example.com")
export const medicoPrueba2 = new Medico(2, "Josefa", "Castro", "josefa@example.com")

const MESES_MAPA = {
  "enero": 0, "febrero": 1, "marzo": 2, "abril": 3, "mayo": 4, "junio": 5,
  "julio": 6, "agosto": 7, "septiembre": 8, "octubre": 9, "noviembre": 10, "diciembre": 11
};

export class MedicosRepository{
  medicos = [medicoPrueba, medicoPrueba2]
  turnosCollection;

  constructor(db, pacientesRepository) {
    this.medicosCollection = db.collection("medicos");
    this.turnosCollection = db.collection("turnos");
    this.pacientesRepository = pacientesRepository; 
    this.inicializarMedicos();
  }

  async inicializarMedicos() {
    const cantidad = await this.medicosCollection.countDocuments()
    if (cantidad === 0) {
        const docs = this.medicos.map(m => ({
            id: m.id,
            nombre: m.nombre,
            apellido: m.apellido,
            email: m.email,
            servicios: m.servicios ?? []
        }))
        await this.medicosCollection.insertMany(docs)
        console.log("Médicos de prueba insertados en MongoDB")
    }
}

  async agregarMedico(medico){
    medico.id = this.obtenerSiguienteIdMedico()
    this.medicos.push(medico);
    return medico
  }
  
  async asegurarIndices() {
    try {
      await this.turnosCollection.createIndex(
        { medicoId: 1, fecha: 1, hora: 1 }, 
        { unique: true }
      );
      console.log("Indice de unicidad de turnos asegurado con éxito.");
    } catch (error) {
      console.log("Indice ya existe o error:", error);
    }
  }
  
  aTurnoDB(turno) {
    return {
      pacienteId: turno.paciente ? turno.paciente.id : null,       
      medicoId: turno.medico ? turno.medico.id : null,           
      especialidad: turno.especialidad,
      monto: turno.monto,
      fecha: turno.fecha,             
      hora: turno.hora,               
      sede: turno.sede,               
      estadoActual: turno.estadoActual,
      posibleFecha: turno.posibleFecha,
      historialEstados: turno.historialEstados 
    };
  }

  async deTurnoDB(turnoDB) {
    const medico = turnoDB.medicoId ? await this.obtenerMedicoPorId(turnoDB.medicoId) : null;
    
    const paciente = turnoDB.pacienteId ? await this.pacientesRepository.obtenerPacientePorId(turnoDB.pacienteId) : null;
    
    const turno = new Turno({
      id: turnoDB._id.toString(), // Convertimos el ObjectId de Mongo a string
      paciente: paciente,
      medico: medico,
      especialidad: turnoDB.especialidad,
      monto: turnoDB.monto,
      fecha: turnoDB.fecha,
      hora: turnoDB.hora,
      sede: turnoDB.sede,
      estadoActual: turnoDB.estadoActual
    });

    turno.posibleFecha = turnoDB.posibleFecha;
    turno.historialEstados = turnoDB.historialEstados || [];

    return turno;
  }

  async agregarMedico(medico){
    await this.medicosCollection.insertOne({
      id: medico.id,
      nombre: medico.nombre,
      apellido: medico.apellido,
      email: medico.email,
      disponibilidades: medico.disponibilidades || [],
      servicios: medico.servicios || [],
      espaciosAgenda: medico.espaciosAgenda || [],
      version: 0
    });
    return medico;
  }

  async existeMedico(id) {
    const medicoData = await this.medicosCollection.findOne({ id: parseInt(id) })
    return medicoData !== null
  }

  async listarMedicos() {
    const medicosData = await this.medicosCollection.find({}).toArray()
    return medicosData.map(medicoData => this.instanciarMedico(medicoData))
  }

  instanciarMedico(medicoData) {
      const disponibilidadesInstanciadas = (medicoData.disponibilidades || []).map(d =>
          new DisponibilidadHoraria(d.id, d.numero, d.mes, d.anio, d.horaInicio, d.horaFin, d.sede)
      )

      const serviciosInstanciados = (medicoData.servicios || []).map(s =>
          new Servicio(s.id, s.nombre, s.tipo, s.duracionEnMins, s.costoServicio)
      )

      const espaciosInstanciados = (medicoData.espaciosAgenda || []).map(e => {
          const espacio = new EspacioEnAgenda(e.id, e.fecha, e.hora, e.sede)
          espacio.ocupado = e.ocupado || false
          return espacio
      })

      const medico = new Medico(
          medicoData.id,
          medicoData.nombre,
          medicoData.apellido,
          medicoData.email,
          serviciosInstanciados,
          medicoData.sedes || [],
          espaciosInstanciados,
          disponibilidadesInstanciadas
      )
      medico.version = medicoData.version || 0;
      return medico
  }

  async obtenerMedicoPorId(id) {
    const medicoData = await this.medicosCollection.findOne({ id: parseInt(id) })
    if (!medicoData) throw new MedicoInexistente(id)
    return this.instanciarMedico(medicoData)
  }
/*
 async obtenerMedicoPorId(id){
    const medicoData = await this.medicosCollection.findOne({ id: parseInt(id) });
    
    if (!medicoData) {
        throw new MedicoInexistente(id);
      //throw new Error(`El Medico con id: ${id} no existe`);
    }
    
    const disponibilidadesInstanciadas = (medicoData.disponibilidades || []).map(d => 
      new DisponibilidadHoraria(
        d.id,
        d.numero,
        d.mes,
        d.anio,
        d.horaInicio,
        d.horaFin,
        d.sede
      )
    )

    const serviciosData = medicoData.servicios || [];
    const serviciosInstanciados = serviciosData.map(s => {
      return new Servicio(
        s.id || 1, 
        s.nombre,
        s.tipo,
        s.duracionEnMins,
        s.costoServicio
      );
    });

    const espaciosInstanciados = (medicoData.espaciosAgenda || []).map(e => {
      const espacio = new EspacioEnAgenda(e.id, e.fecha, e.hora, e.sede);
      espacio.ocupado = e.ocupado || false; 
      return espacio;
    });

    return new Medico(
      medicoData.id,
      medicoData.nombre,
      medicoData.apellido,
      medicoData.email,
      serviciosInstanciados,
      medicoData.sedes || [],
      espaciosInstanciados,
      disponibilidadesInstanciadas 
    );
  }*/


  async guardarMedico(medicoActualizado, idReal = null){
    const listaDisponibilidades = medicoActualizado.disponibilidades || [];
    const disponibilidadesPlanas = listaDisponibilidades.map(d => ({
      numero: d.numero,
      mes: d.mes,
      anio: d.anio,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      sede: d.sede
    }));

    const listaServicios = medicoActualizado.obtenerServicios 
      ? medicoActualizado.obtenerServicios() 
      : (medicoActualizado.servicios || []);

    const serviciosPlanos = listaServicios.map((s, index) => ({
      id: s.id || (index + 1),
      nombre: s.nombre,
      tipo: s.tipo,
      duracionEnMins: s.duracionEnMins,
      costoServicio: s.costoServicio
    }));

   const espaciosPlanos = (medicoActualizado.espaciosAgenda || []).map(e => ({
      id: e.id,
      fecha: e.fecha,
      hora: e.hora,
      sede: e.sede,
      ocupado: e.ocupado
    }));


    let idFinal = medicoActualizado.id ?? medicoActualizado._id ?? idReal;
    if (typeof idFinal === 'object' && idFinal !== null) {
      idFinal = idFinal.id ?? idFinal.medicoId ?? Object.values(idFinal)[0];
    }
    
    //-- LOCK OPTIMISTA :) --
    const versionActual = medicoActualizado.version || 0;
    //busca un medico que coincida el id y la version
    const queryLock = { id: parseInt(idFinal), version: versionActual};
 
    const resultado = await this.medicosCollection.updateOne(
      queryLock, 
      {
        $set: {
          disponibilidades: disponibilidadesPlanas,
          servicios: serviciosPlanos,
          espaciosAgenda: espaciosPlanos
        },
        $inc: { version: 1 } 
      }
    );

    if (resultado.matchedCount === 0) { //si el numero de version es distinto no va a matchear
      throw new Error("CONCURRENCIA_MEDICO");
    }

    // Si todo salió bien, actualizamos la memoria local
    medicoActualizado.version = versionActual + 1;
    return medicoActualizado;
  }

  async borrarMedico(medico){
    await this.medicosCollection.deleteOne({ id: medico.id });
  }

  async obtenerSiguienteIdMedico() { 
    return (this.medicos[this.medicos.length - 1]?.id || 0) + 1;
  }

  // --------- Disponibilidades ---------
 async agregarDisponibilidad(medicoId, disponibilidad) {
    const idBuscado = Number(medicoId);
    
    const medicoData = await this.medicosCollection.findOne({ id: idBuscado });
    if (!medicoData) {
      throw new MedicoInexistente(idBuscado);
    }

    const disponibilidadesInstanciadas = (medicoData.disponibilidades || []).map((d, index) => {
      return new DisponibilidadHoraria(
        d.id || d.numero || (index + 1),
        d.numero,
        d.mes,
        d.anio,
        d.horaInicio,
        d.horaFin,
        d.sede
      );
    });

    const medicoInstancia = new Medico(
      medicoData.id,
      medicoData.nombre,
      medicoData.apellido,
      medicoData.email,
      medicoData.servicios || [], 
      medicoData.sedes || [],
      medicoData.espaciosAgenda || [], 
      disponibilidadesInstanciadas     
    );

    medicoInstancia.agregarDisponibilidad(disponibilidad);
    medicoInstancia.recalcularAgenda(); 

    const disponibilidadesPlanos = medicoInstancia.disponibilidades.map(d => ({
      id: d.id,
      numero: d.numero,
      mes: d.mes,
      anio: d.anio,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      sede: d.sede
    }));

    const agendaPlanos = medicoInstancia.espaciosAgenda.map(e => ({
      id: e.id,
      fecha: e.fecha,
      hora: e.hora,
      sede: e.sede,
      ocupado: e.ocupado
    }));

    await this.medicosCollection.updateOne(
      { id: idBuscado },
      { 
        $set: { 
          disponibilidades: disponibilidadesPlanos,
          espaciosAgenda: agendaPlanos
        } 
      }
    );

    return medicoInstancia;
  }

  async obtenerDisponibilidades(medicoId) {
    const medico = await this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidades();
  }

  async obtenerDisponibilidadPorId(medicoId, idDisponibilidad) {
    const medico = await this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidadPorId(idDisponibilidad);
  }

  async obtenerDisponibilidadPorMes(medicoId, mes) {
    const medico = await this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidadPorMes(mes);
  }

  
  
  async actualizarDisponibilidad(medicoId, idDisponibilidad, nuevosDatos) {
    const idBuscado = Number(medicoId);

    const medicoData = await this.medicosCollection.findOne({ id: idBuscado });
    if (!medicoData) {
      throw new MedicoInexistente(idBuscado);
    }

    const disponibilidadesInstanciadas = (medicoData.disponibilidades || []).map((d, index) => {
      return new DisponibilidadHoraria(
        d.id || d.numero || (index + 1),
        d.numero,
        d.mes,
        d.anio,
        d.horaInicio,
        d.horaFin,
        d.sede
      );
    });

    const serviciosInstanciados = (medicoData.servicios || []).map(s => 
      new Servicio(s.id, s.nombre, s.tipo, s.duracionEnMins, s.costoServicio)
    );

    const medicoInstancia = new Medico(
      medicoData.id,
      medicoData.nombre,
      medicoData.apellido,
      medicoData.email,
      serviciosInstanciados,
      medicoData.sedes || [],
      medicoData.espaciosAgenda || [], // Los turnos reservados viajan acá adentro
      disponibilidadesInstanciadas
    );

    const disponibilidad = medicoInstancia.actualizarDisponibilidad(idDisponibilidad, nuevosDatos);

    const disponibilidadesPlanos = medicoInstancia.disponibilidades.map(d => ({
      id: d.id,
      numero: d.numero,
      mes: d.mes,
      anio: d.anio,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      sede: d.sede
    }));

    const agendaPlanos = medicoInstancia.espaciosAgenda.map(e => ({
      id: e.id,
      fecha: e.fecha,
      hora: e.hora,
      sede: e.sede,
      ocupado: e.ocupado
    }));

    await this.medicosCollection.updateOne(
      { id: idBuscado },
      { 
        $set: { 
          disponibilidades: disponibilidadesPlanos,
          espaciosAgenda: agendaPlanos
        } 
      }
    );

    return disponibilidad;
  }

  async eliminarDisponibilidad(medicoId, idDisponibilidad) {

    const idBuscado = Number(medicoId);
    
    const medicoData = await this.medicosCollection.findOne({ id: idBuscado });
    
    if (!medicoData) {
      throw new MedicoInexistente(idBuscado); 
    }

    const disponibilidadesInstanciadas = (medicoData.disponibilidades || []).map((d, index) => ({
      id: d.id || (index + 1), 
      numero: d.numero,
      mes: d.mes,
      anio: d.anio,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      sede: d.sede
    }));

    const serviciosInstanciados = (medicoData.servicios || []).map(s => 
      new Servicio(s.id, s.nombre, s.tipo, s.duracionEnMins, s.costoServicio)
    );

    const medicoInstancia = new Medico(
      medicoData.id,
      medicoData.nombre,
      medicoData.apellido,
      medicoData.email,
      serviciosInstanciados,
      medicoData.sedes || [],
      medicoData.espaciosAgenda || [], 
      disponibilidadesInstanciadas
    );

    medicoInstancia.eliminarDisponibilidad(idDisponibilidad);

    const disponibilidadesPlanos = medicoInstancia.disponibilidades.map(d => ({
      id: d.id, 
      numero: d.numero,
      mes: d.mes,
      anio: d.anio,
      horaInicio: d.horaInicio,
      horaFin: d.horaFin,
      sede: d.sede
    }));

    const agendaPlanos = medicoInstancia.espaciosAgenda.map(e => ({
      id: e.id,
      fecha: e.fecha,
      hora: e.hora,
      sede: e.sede,
      ocupado: e.ocupado 
    }));

    await this.medicosCollection.updateOne(
      { id: idBuscado },
      { 
        $set: { 
          disponibilidades: disponibilidadesPlanos,
          espaciosAgenda: agendaPlanos
        } 
      }
    );
  }


  //Servicios
 
  async agregarServicio(medicoId, servicio) {
    const doc = await this.medicosCollection.findOne({ id: medicoId })
    if (!doc) throw new MedicoInexistente(medicoId)

    // Validación: no puede haber dos servicios con mismo nombre y tipo
    const yaExiste = (doc.servicios ?? []).some(s => s.nombre === servicio.nombre && s.tipo === servicio.tipo)
    if (yaExiste) throw new ServicioYaExistente(servicio.nombre, servicio.tipo)

    await this.medicosCollection.updateOne(
        { id: medicoId },
        { $push: { servicios: { id: servicio.id, nombre: servicio.nombre, tipo: servicio.tipo, duracionEnMins: servicio.duracionEnMins, costoServicio: servicio.costoServicio } } }
    )
    return servicio
  }

  async obtenerServicios(medicoId) {
    const doc = await this.medicosCollection.findOne({ id: medicoId })
    if (!doc) throw new MedicoInexistente(medicoId)
    return doc.servicios ?? []
  }

  async obtenerServicioPorId(medicoId, servicioId) {
    const doc = await this.medicosCollection.findOne({ id: medicoId })
    if (!doc) throw new MedicoInexistente(medicoId)
    const servicio = doc.servicios?.find(s => s.id === servicioId)
    if (!servicio) throw new ServicioInexistente(servicioId)
    return servicio
  }

  async actualizarServicio(medicoId, servicioId, datos) {
    await this.obtenerServicioPorId(medicoId, servicioId) // valida que existan

    const campos = {}
    if (datos.nombre !== undefined) campos["servicios.$.nombre"] = datos.nombre
    if (datos.tipo !== undefined) campos["servicios.$.tipo"] = datos.tipo
    if (datos.duracionEnMins !== undefined) campos["servicios.$.duracionEnMins"] = datos.duracionEnMins
    if (datos.costoServicio !== undefined) campos["servicios.$.costoServicio"] = datos.costoServicio

    await this.medicosCollection.updateOne( //
        { id: medicoId, "servicios.id": servicioId },
        { $set: campos }
    )
    return await this.obtenerServicioPorId(medicoId, servicioId)
  }

  async eliminarServicio(medicoId, servicioId) {
    const servicio = await this.obtenerServicioPorId(medicoId, servicioId) // valida que exista
    await this.medicosCollection.updateOne(
        { id: medicoId },
        { $pull: { servicios: { id: servicioId } } }
    )
    return servicio


  }

  // --------- Turnos ---------

  turnos = []

  async agregarTurno(turno) {
    const turnoDB = this.aTurnoDB(turno);
    const resultado = await this.turnosCollection.insertOne(turnoDB);
    
    turno.id = resultado.insertedId.toString(); 
    return turno;
  }

  async listarTurnos(){
    return this.turnos;
  }


  async obtenerTurnoPorId(idTurno, idMedico) {
    const medico = this.obtenerMedicoPorId(idMedico)
    const turno = medico.turnosReservados.find(t => t.id === idTurno);
    if (!turno) {
        throw new TurnoInexistente(idTurno)
    }
    return turno;
  }

  async obtenerTurnoPorId(idTurno, idMedico) {
    const turnoDB = await this.turnosCollection.findOne({ _id: new ObjectId(idTurno) });
    
    if (!turnoDB) {
        throw new TurnoInexistente(idTurno);
    }
    
    //validar que el idMedico coincida
    if (idMedico && turnoDB.medicoId !== parseInt(idMedico)) {
        throw new TurnoInexistente(idTurno); 
    }

    return await this.deTurnoDB(turnoDB);
  }

 async guardarTurno(turnoActualizado) {
    await this.turnosCollection.updateOne(
      { _id: new ObjectId(turnoActualizado.id) },
      { $set: this.aTurnoDB(turnoActualizado) }
    );
    return turnoActualizado;
  }

  async borrarTurno(turno){
    await this.turnosCollection.deleteOne({ _id: new ObjectId(turno.id) })
  }

  //busqueda turnos
  async obtenerTodos() {
    return this.turnos.filter(turno => turno.estadoActual === Estado.DISPONIBLE)
  }

  async consultarHistorialPaciente(pacienteId) {
    //const pacienteIdInt = parseInt(pacienteId);
    /*const turnosDB = await this.collection
      .find({ pacienteId: pacienteId })
      .sort({ fecha: 1, hora: 1 })
      .toArray();
    */
    const turnosDB = await this.turnosCollection
      .find({ pacienteId: pacienteId })
      .sort({ fecha: 1, hora: 1 })
      .toArray();
    const historialCompleto = await Promise.all(
      turnosDB.map((turnoDB) => this.deTurnoDB(turnoDB))
    );

    return historialCompleto;
  }

  
  async obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
    let turnosSimulados = []
    const medicosPlanos = await this.listarMedicos()

    const medicosDelSistema = medicosPlanos.map(medicoData => {
      if (typeof medicoData.obtenerServicios === 'function') return medicoData;

      const disponibilidadesInstanciadas = (medicoData.disponibilidades || []).map(d => ({
        numero: d.numero,
        mes: d.mes,
        anio: d.anio || 2026,
        horaInicio: d.horaInicio, 
        horaFin: d.horaFin,      
        sede: d.sede
      }));

      const serviciosData = medicoData.servicios || [];
      
      const serviciosInstanciados = serviciosData.map(s => {
        return new Servicio(
          s.id || 1, 
          s.nombre,
          s.tipo,
          s.duracionEnMins,
          s.costoServicio
        );
      });
      
      return new Medico(
        medicoData.id,
        medicoData.nombre,
        medicoData.apellido,
        medicoData.email,
        serviciosInstanciados,
        medicoData.sedes || [],
        medicoData.espaciosAgenda || [],
        disponibilidadesInstanciadas 
      );
    });

    for (const medico of medicosDelSistema) {
        if (!medico.espaciosAgenda) continue;

        const espaciosLibres = medico.espaciosAgenda.filter(espacio => !espacio.ocupado)

        const mapeadosATurno = espaciosLibres.map(espacio => {
            const busqueda = (filtros.especialidad ?? filtros.practica)?.trim().toLowerCase()
            const servicio = medico.obtenerServicios().find(s => s.nombre.trim().toLowerCase() === busqueda) || medico.obtenerServicios()[0]

            let fechaHoraDate;
            try {
              if (espacio.fecha && espacio.fecha.includes(" de ")) {
                const partes = espacio.fecha.split(" de ");
                const dia = parseInt(partes[0]) || 1;
                const mesNombre = partes[1]?.toLowerCase().trim();
                
                const mesIndex = MESES_MAPA[mesNombre] ?? 0;
                const anio = parseInt(partes[2]) || 2026;

                const [horas, minutos] = (espacio.hora || "00:00").split(":").map(Number);
                
                fechaHoraDate = new Date(anio, mesIndex, dia, horas, minutos);
              } else {
                fechaHoraDate = new Date(`${espacio.fecha}T${espacio.hora}:00`);
              }
            } catch(e) {
              fechaHoraDate = new Date();
            }

            return new Turno({
                id: espacio.id,
                fecha: espacio.fecha,
                hora: espacio.hora,
                fechaHora: fechaHoraDate, 
                sedeId: espacio.sede,    
                sede: espacio.sede,
                medico: medico,          
                estadoActual: "DISPONIBLE",
                monto: servicio?.costoServicio ?? 0,
                especialidad: filtros.especialidad ?? filtros.practica ?? servicio?.nombre ?? "Consulta"
            })
        })

        turnosSimulados.push(...mapeadosATurno)
    }
    
    if (filtros.especialidad !== undefined || filtros.practica !== undefined) {
        const busqueda = (filtros.especialidad ?? filtros.practica).trim().toLowerCase()
        turnosSimulados = turnosSimulados.filter(t => t.especialidad.toLowerCase() === busqueda)
    }

    if (filtros.medicoId !== undefined) {
        turnosSimulados = turnosSimulados.filter(t => t.medico?.id === parseInt(filtros.medicoId))
    }

    if (filtros.sedeId !== undefined) {
        turnosSimulados = turnosSimulados.filter(t => t.sedeId === filtros.sedeId)
    }

    if (filtros.fechaDesde !== undefined) {
        const desde = new Date(filtros.fechaDesde)
        turnosSimulados = turnosSimulados.filter(t => t.fechaHora >= desde)
    }

    if (filtros.fechaHasta !== undefined) {
        const hasta = new Date(filtros.fechaHasta)
        turnosSimulados = turnosSimulados.filter(t => t.fechaHora <= hasta)
    }

    try {
        const resultadoOrdenado = this.ordenarTurnos(turnosSimulados, filtros.ordenarPor, filtros.orden, filtros.especialidad ?? filtros.practica);
        
        if (Array.isArray(resultadoOrdenado)) {
            turnosSimulados = resultadoOrdenado;
        } else {
            console.log("⚠️ Advertencia: ordenarTurnos no devolvió un array. Se conserva el orden actual.");
        }
    } catch (error) {
        console.error("⚠️ Error al ordenar turnos, se omite el ordenamiento:", error.message);
    }

    const inicio = (numeroPagina - 1) * limitePorPagina
    const fin = inicio + limitePorPagina

    return {
        turnos: turnosSimulados.slice(inicio, fin),
        totalTurnos: turnosSimulados.length
    }
  }
  
 ordenarTurnos(turnos, ordenarPor = "fecha", orden = "asc", especialidadFiltro = null) {
      const factor = orden === "desc" ? -1 : 1;
      
      const campoOrden = (ordenarPor === "monto" || ordenarPor === "costo") ? "costo" : "fecha";

      const criterios = {
          costo: (a, b) => {
              const montoA = Number(a.monto) || 0;
              const montoB = Number(b.monto) || 0;
              return (montoA - montoB) * factor;
          },
          fecha: (a, b) => {
              const obtenerMilisegundos = (turno) => {
                  if (turno.fechaHora instanceof Date && !isNaN(turno.fechaHora.getTime())) {
                      return turno.fechaHora.getTime();
                  }

                  try {
                      if (turno.fecha && typeof turno.fecha === 'string' && turno.fecha.includes(" de ")) {
                          const partes = turno.fecha.split(" de ");
                          const dia = parseInt(partes[0]) || 1;
                          const mesNombre = partes[1]?.toLowerCase().trim();
                          const mesIndex = MESES_MAPA[mesNombre] ?? 0;
                          const anio = parseInt(partes[2]) || 2026;
                          const [horas, minutos] = (turno.hora || "00:00").split(":").map(Number);
                          
                          return new Date(anio, mesIndex, dia, horas, minutos).getTime();
                      }
                  } catch (e) {
                  }
                  return 0;
              };

              const tiempoA = obtenerMilisegundos(a);
              const tiempoB = obtenerMilisegundos(b);

              return (tiempoA - tiempoB) * factor;
          }
      };

      const comparar = criterios[campoOrden];
      return [...turnos].sort(comparar);
  }

  async ordenarTurnosPorMonto(turnos, filtros, paciente) {
    const { especialidad, practica, orden } = filtros;
    const busquedaEspecialidad = especialidad ?? practica;

    return turnos.sort((a, b) => {
      let montoA = a.monto;
      if (montoA === 0 && busquedaEspecialidad && a.medico) {
        const sA = a.medico.obtenerServicios().find(s => s.nombre === busquedaEspecialidad);
        montoA = sA?.costoServicio ?? 0;
      }
      if (paciente?.plan && busquedaEspecialidad && montoA > 0) {
        montoA = paciente.plan.calcularCosto(montoA, busquedaEspecialidad).costoTotal;
      }

      let montoB = b.monto;
      if (montoB === 0 && busquedaEspecialidad && b.medico) {
        const sB = b.medico.obtenerServicios().find(s => s.nombre === busquedaEspecialidad);
        montoB = sB?.costoServicio ?? 0;
      }
      if (paciente?.plan && busquedaEspecialidad && montoB > 0) {
        montoB = paciente.plan.calcularCosto(montoB, busquedaEspecialidad).costoTotal;
      }

      if (montoA === 0 && a.medico) {
        const costos = a.medico.obtenerServicios().map(s => s.costoServicio);
        montoA = orden?.toLowerCase() === 'desc' ? Math.max(...costos, 0) : Math.min(...costos, 0);
      }
      if (montoB === 0 && b.medico) {
        const costos = b.medico.obtenerServicios().map(s => s.costoServicio);
        montoB = orden?.toLowerCase() === 'desc' ? Math.max(...costos, 0) : Math.min(...costos, 0);
      }

      if (orden?.toLowerCase() === 'desc') {
        return montoB - montoA;
      } else {
        return montoA - montoB;
      }
    });
  }

}