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
/*
const servicioPrueba = new Servicio(1, "Cardiologia", "Estudio", 30, 1810)
const servicioPrueba2 = new Servicio(2, "Oftalmologia", "Estudio", 20, 1018)

export const medicoPrueba = new Medico(1, "Juan", "Castro", "juan@example.com", [servicioPrueba])
export const medicoPrueba2 = new Medico(2, "Josefa", "Castro", "josefa@example.com", [servicioPrueba2])
*/
export const medicoPrueba = new Medico(1, "Juan", "Castro", "juan@example.com")
export const medicoPrueba2 = new Medico(2, "Josefa", "Castro", "josefa@example.com")

const MESES_MAPA = {
  "enero": 0, "febrero": 1, "marzo": 2, "abril": 3, "mayo": 4, "junio": 5,
  "julio": 6, "agosto": 7, "septiembre": 8, "octubre": 9, "noviembre": 10, "diciembre": 11
};


export class MedicosRepository{
  medicos = [medicoPrueba, medicoPrueba2]
  collection;

  constructor(db) {
    this.turnosCollection = db.collection("turnos"); //REVISAR!!! NO SE SI EL NOMBRE CORRECTO ES ESTE!!
    this.medicosCollection = db.collection("medicos");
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

  async listarMedicos(){
    return this.medicos;
  }

  async obtenerMedicoPorId(id){
    const medico = this.medicos.find(p => p.id === id);
    if(!medico){
      throw new MedicoInexistente(id)
    }
    return medico;
  }

  async guardarMedico(medicoActualizado){
    remove(this.medicos, p => p.id === medicoActualizado.id)
    this.medicos.push(medicoActualizado);
    return medicoActualizado
  }

  async borrarMedico(medico){
    remove(this.medicos, p => p.nombre === medico.nombre);
  }

  async obtenerSiguienteIdMedico() { //TODO en una DB real no es necesario
    return (this.medicos[this.medicos.length - 1]?.id || 0) + 1;
  }

  // Disponibilidades
  async agregarDisponibilidad(medicoId, disponibilidad) {
    const medico = this.obtenerMedicoPorId(medicoId);
    medico.agregarDisponibilidad(disponibilidad);
    medico.recalcularAgenda(); // Recalculamos la agenda cada vez que se agrega una disponibilidad
    return medico;
  }

  async obtenerDisponibilidades(medicoId) {
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidades();
  }

  async obtenerDisponibilidadPorId(medicoId, idDisponibilidad) {
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidadPorId(idDisponibilidad);
  }

  async obtenerDisponibilidadPorDia(medicoId, dia) {
    const medico = this.obtenerMedicoPorId(medicoId);
    return medico.obtenerDisponibilidadPorDia(dia);
  }

  async actualizarDisponibilidad(medicoId, idDisponibilidad, nuevosDatos) {
    const medico = this.obtenerMedicoPorId(medicoId);
    const disponibilidad = medico.actualizarDisponibilidad(idDisponibilidad, nuevosDatos);
    return disponibilidad;
  }

  async eliminarDisponibilidad(medicoId, idDisponibilidad) {
    const medico = this.obtenerMedicoPorId(medicoId);
    const disponibilidadEliminada = medico.eliminarDisponibilidad(idDisponibilidad);
    return disponibilidadEliminada;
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

  //Turnos

  turnos = []

  async agregarTurno(turno){
    turno.id = this.obtenerSiguienteIdTurno()
    this.turnos.push(turno);
    return turno
  }

  async listarTurnos(){
    return this.turnos;
  }

 /* obtenerTurnoPorId(idTurno, idMedico){
    const medico = this.obtenerMedicoPorId(idMedico)
    const turno = medico.turnosReservados.find(t => t.id === idTurno);
    if(!turno){
      throw new TurnoInexistente(id)
    }
    return turno;
  },
*/

  async obtenerTurnoPorId(idTurno) {
    const turno = this.turnos.find(t => t.id === idTurno)
    if (!turno) {
        throw new TurnoInexistente(idTurno)
    }
    return turno
  }
  async guardarTurno(turnoActualizado){
    remove(this.turnos, p => p.id === turnoActualizado.id)
    this.turnos.push(turnoActualizado);
    return turnoActualizado
  }

  async borrarTurno(turno){
    remove(this.turnos, p => p.nombre === turno.nombre);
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
    return this.turnos
        .filter(turno => turno.paciente && turno.paciente.id === pacienteId)
        .sort((a, b) => {
            if (a.fecha === b.fecha) return a.hora.localeCompare(b.hora)
            return a.fecha.localeCompare(b.fecha)
        })
  }

  async obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
  
    let turnosSimulados = []
    const medicosDelSistema = await this.listarMedicos()

    for (const medico of medicosDelSistema) {
        // Si no tiene espacios generados aún, lo salteamos
        if (!medico.espaciosAgenda) continue;

        const espaciosLibres = medico.espaciosAgenda.filter(espacio => !espacio.ocupado)

        const mapeadosATurno = espaciosLibres.map(espacio => {
            const busqueda = (filtros.especialidad ?? filtros.practica)?.trim().toLowerCase()
            const servicio = medico.obtenerServicios().find(s => s.nombre.trim().toLowerCase() === busqueda) || medico.obtenerServicios()[0]

            const fechaHoraDate = new Date(`${espacio.fecha}T${espacio.hora}:00`)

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
    
    // Filtro por Especialidad / Práctica
    if (filtros.especialidad !== undefined || filtros.practica !== undefined) {
        const busqueda = (filtros.especialidad ?? filtros.practica).trim().toLowerCase()
        const medicosConServicio = this.listarMedicos()
            .filter(m => m.obtenerServicios()
                .some(s => s.nombre.trim().toLowerCase() === busqueda)
            )
            .map(m => m.id)
        turnosSimulados = turnosSimulados.filter(t => medicosConServicio.includes(t.medico?.id))
    }

    // Filtro por Médico ID
    if (filtros.medicoId !== undefined) {
        turnosSimulados = turnosSimulados.filter(t => t.medico?.id === parseInt(filtros.medicoId))
    }

    // Filtro por Sede ID
    if (filtros.sedeId !== undefined) {
        turnosSimulados = turnosSimulados.filter(t => t.sedeId === filtros.sedeId)
    }

    // Filtro Fecha Desde
    if (filtros.fechaDesde !== undefined) {
        const desde = new Date(filtros.fechaDesde)
        turnosSimulados = turnosSimulados.filter(t => t.fechaHora >= desde)
    }

    // Filtro Fecha Hasta
    if (filtros.fechaHasta !== undefined) {
        const hasta = new Date(filtros.fechaHasta)
        turnosSimulados = turnosSimulados.filter(t => t.fechaHora <= hasta)
    }

    // 3. ORDENAMIENTO 
    turnosSimulados = this.ordenarTurnos(turnosSimulados, filtros.ordenarPor, filtros.orden, filtros.especialidad ?? filtros.practica)

    // 4. PAGINACIÓN 
    const inicio = (numeroPagina - 1) * limitePorPagina
    const fin = inicio + limitePorPagina

    return {
        turnos: turnosSimulados.slice(inicio, fin),
        totalTurnos: turnosSimulados.length
    }
  }
    
  
  async ordenarTurnos(turnos, ordenarPor = "fecha", orden = "asc", especialidadFiltro = null) {
      const factor = orden === "desc" ? -1 : 1

      const criterios = {
          costo: (a, b) => {
              const getCosto = (turno) => {
                  const servicios = turno.medico?.obtenerServicios() ?? []
                  if (especialidadFiltro) {
                      const normalizada = especialidadFiltro.trim().toLowerCase()
                      const servicio = servicios.find(s => s.nombre.trim().toLowerCase() === normalizada)
                      return servicio?.costoServicio ?? 0
                  }
                  return Math.min(...servicios.map(s => s.costoServicio), 0)
              }
              return (getCosto(a) - getCosto(b)) * factor
          },
          //fecha: (a, b) => (new Date(a.fecha) - new Date(b.fecha)) * factor
          fecha: (a, b) => {
              // Función auxiliar interna para parsear las partes del string
              const parsearFechaString = (stringFecha, stringHora) => {
                  if (!stringFecha || typeof stringFecha !== 'string') return new Date(0);
                  
                  // Rompemos el string ["15", "Junio", "2026"] sacando la palabra "de"
                  const partes = stringFecha.split(" de ");
                  const dia = parseInt(partes[0]) || 1;
                  const mesNombre = partes[1]?.toLowerCase().trim();
                  const mesIndex = MESES_MAPA[mesNombre] ?? 0;
                  const anio = parseInt(partes[2]) || 2026;

                  const [horaH, horaM] = (stringHora || "00:00").split(":").map(Number);

                  return new Date(anio, mesIndex, dia, horaH, horaM);
              };

              const dateA = parsearFechaString(a.fecha, a.hora);
              const dateB = parsearFechaString(b.fecha, b.hora);

              return (dateA - dateB) * factor;
          }
          //hasta aca
      }

      const comparar = criterios[ordenarPor] ?? criterios.fecha
      return [...turnos].sort(comparar)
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