import {remove} from "lodash-es";
import {MedicoInexistente} from "../excepciones/excepcionesMedicos.js";
import { Medico } from "../domain/Medico.js";
import { Servicio } from "../domain/Servicio.js";
import {TurnoInexistente} from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";
import { Estado } from "../domain/EstadoTurno.js"
import { PacientesRepository } from "./pacientesRepository.js";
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

  constructor(db) {
    this.medicosCollection = db.collection("medicos");
    this.turnosCollection = db.collection("turnos");

    //para el lock optimista: creo indice unico para evitar condiciones de carrera en mismo turno
    this.turnosCollection.createIndex(
      { medicoId: 1, fecha: 1, hora: 1 }, 
      { unique: true }
    ).catch(err => console.log("Indice ya existe o error:", err));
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
    
    const paciente = turnoDB.pacienteId ? await PacientesRepository.obtenerPacientePorId(turnoDB.pacienteId) : null;
    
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
      espaciosAgenda: medico.espaciosAgenda || []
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

      return new Medico(
          medicoData.id,
          medicoData.nombre,
          medicoData.apellido,
          medicoData.email,
          serviciosInstanciados,
          medicoData.sedes || [],
          espaciosInstanciados,
          disponibilidadesInstanciadas
      )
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

    const resultado = await this.medicosCollection.updateOne(
      { id: parseInt(idFinal) }, 
      {
        $set: {
          disponibilidades: disponibilidadesPlanas,
          servicios: serviciosPlanos,
          espaciosAgenda: espaciosPlanos
        }
      }
    );


    return medicoActualizado;
  }

  async borrarMedico(medico){
    await this.medicosCollection.deleteOne({ id: medico.id });
  }

  async obtenerSiguienteIdMedico() { 
    return (this.medicos[this.medicos.length - 1]?.id || 0) + 1;
  }

  // Disponibilidades
  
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

  async agregarServicio(medicoId, servicio){
    try {
      const medico = await this.obtenerMedicoPorId(medicoId);
      
      const serviciosActuales = medico.obtenerServicios() || [];
      const proximoId = serviciosActuales.length > 0 
        ? Math.max(...serviciosActuales.map(s => s.id || 0)) + 1 
        : 1;

      const servicioInstanciado = new Servicio(
        proximoId,
        servicio.nombre,
        servicio.tipo,
        parseInt(servicio.duracionEnMins) || 30,
        parseFloat(servicio.costoServicio) || 0
      );

      medico.agregarServicio(servicioInstanciado);
      medico.recalcularAgenda(); 
      
      await this.guardarMedico(medico, medicoId); 
      return medico;

    } catch (error) {
    
      throw error;
    }
  }


  async obtenerServicios(medicoId){
    const medico= await this.obtenerMedicoPorId(medicoId);
    return medico.obtenerServicios();
  }

  async obtenerServicioPorId(medicoId,servicioId){
    const medico = await this.obtenerMedicoPorId(medicoId);
    return medico.obtenerServicioPorId(servicioId);
  }

  async actualizarServicio(medicoId, servicioId, datos){
    const medico = await this.obtenerMedicoPorId(medicoId);
    const servicio = medico.actualizarServicio(servicioId, datos);
    await this.guardarMedico(medico);
    return servicio;
  }

  async eliminarServicio(medicoId, servicioId) {
    const medico = await this.obtenerMedicoPorId(medicoId);
    const servicioEliminado = medico.eliminarServicio(servicioId);
    await this.guardarMedico(medico);
    return servicioEliminado;  
  }
  

  //Turnos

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

  async obtenerSiguienteIdTurno() { //TODO en una DB real no es necesario
    return (this.turnos[this.turnos.length - 1]?.id || 0) + 1;
  }

  //busqueda turnos
  async obtenerTodos() {
    return this.turnos.filter(turno => turno.estadoActual === Estado.DISPONIBLE)
  }
  

 /* consultarHistorialPaciente(pacienteId) {
    let historialCompleto = [];
    const medicosDelSistema = this.listarMedicos();

    for (const medico of medicosDelSistema) {
        if (!medico.turnosReservados || medico.turnosReservados.length === 0) continue;

        const turnosDelPaciente = medico.turnosReservados.filter(
            turno => turno.paciente && turno.paciente.id === pacienteId
        );

        historialCompleto.push(...turnosDelPaciente);
    }

    historialCompleto.sort((a, b) => {
        if (a.fecha === b.fecha) return a.hora.localeCompare(b.hora);
        return a.fecha.localeCompare(b.fecha);
    });

    return historialCompleto;
  },*/

  async consultarHistorialPaciente(pacienteId) {
    let historialCompleto = [];
    const medicosDelSistema = this.listarMedicos();

    for (const medico of medicosDelSistema) {
        if (!medico.turnosReservados || medico.turnosReservados.length === 0) continue;

        const turnosDelPaciente = medico.turnosReservados.filter(
            turno => turno.paciente && turno.paciente.id === pacienteId
        );

        historialCompleto.push(...turnosDelPaciente);
    }

    historialCompleto.sort((a, b) => {
        if (a.fecha === b.fecha) return a.hora.localeCompare(b.hora);
        return a.fecha.localeCompare(b.fecha);
    });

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