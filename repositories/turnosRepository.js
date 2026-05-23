import {remove} from "lodash-es";
import {TurnoInexistente} from "../excepciones/excepcionesTurnos.js";
import { Turno } from "../domain/Turno.js";
import { Estado } from "../domain/EstadoTurno.js"
import { PacientesRepository } from "./pacientesRepository.js";
import { MedicosRepository } from "./medicosRepository.js"

export const TurnosRepository = {
 /* turnos: [],

  agregarTurno(turno){
    turno.id = this.obtenerSiguienteId()
    this.turnos.push(turno);
    return turno
  },

  listar(){
    return this.turnos;
  },

  obtenerTurnoPorId(id){
    const turno = this.turnos.find(p => p.id === id);
    if(!turno){
      throw new TurnoInexistente(id)
    }
    return turno;
  },

  guardarTurno(turnoActualizado){
    remove(this.turnos, p => p.id === turnoActualizado.id)
    this.turnos.push(turnoActualizado);
    return turnoActualizado
  },

  borrar(turno){
    remove(this.turnos, p => p.nombre === turno.nombre);
  },

  obtenerSiguienteId() { //TODO en una DB real no es necesario
    return (this.turnos[this.turnos.length - 1]?.id || 0) + 1;
  },

  //busqueda turnos
  obtenerTodos() {
    return this.turnos.filter(turno => turno.estadoActual === Estado.DISPONIBLE)
  },

  consultarHistorialPaciente(pacienteId) {
    PacientesRepository.obtenerPacientePorId(pacienteId); //reviso que el id correponda a un paciente reusando la logica del pacientesRepo
    return this.turnos.filter(turno => turno.paciente && turno.paciente.id === pacienteId);
  },
*/
 /* obtenerPaginados(numeroPagina, limitePorPagina, filtros = {}) {
    let turnos = this.obtenerTodos()

    if (filtros.especialidad !== undefined || filtros.practica !== undefined) {
        const busqueda = (filtros.especialidad ?? filtros.practica).trim().toLowerCase()
        const medicosConServicio = MedicosRepository.listar()
            .filter(m => m.obtenerServicios()
                .some(s => s.nombre.trim().toLowerCase() === busqueda)
            )
            .map(m => m.id)
        turnos = turnos.filter(t => medicosConServicio.includes(t.medico?.id))
    }

    if (filtros.medicoId !== undefined) {
        turnos = turnos.filter(t => t.medico?.id === filtros.medicoId)
    }

    if (filtros.sedeId !== undefined) {
        turnos = turnos.filter(t => t.sedeId === filtros.sedeId)
    }

    if (filtros.fechaDesde !== undefined) {
        const desde = new Date(filtros.fechaDesde)
        turnos = turnos.filter(t => t.fechaHora >= desde)
    }

    if (filtros.fechaHasta !== undefined) {
        const hasta = new Date(filtros.fechaHasta)
        turnos = turnos.filter(t => t.fechaHora <= hasta)
    }

    turnos = this.ordenar(turnos, filtros.ordenarPor, filtros.orden, filtros.especialidad ?? filtros.practica)
    //turnos = this.ordenar(turnos, filtros.ordenarPor, filtros.orden)

    const inicio = (numeroPagina - 1) * limitePorPagina
    const fin = inicio + limitePorPagina

    return {
        turnos: turnos.slice(inicio, fin),
        totalTurnos: turnos.length
    }
  },
*/
  /*ordenar(turnos, ordenarPor = "fecha", orden = "asc", especialidadFiltro = null) {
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
        fecha: (a, b) => (new Date(a.fecha) - new Date(b.fecha)) * factor
    }

    const comparar = criterios[ordenarPor] ?? criterios.fecha
    return [...turnos].sort(comparar)
  },
*/
  /*
  ordenar(turnos, ordenarPor = "fecha", orden = "asc", paciente = null) {
    const factor = orden === "desc" ? -1 : 1

    return [...turnos].sort((a, b) => {
      if (ordenarPor === "costo") {
        const costoA = paciente?.plan
          ? paciente.plan.calcularCosto(a.monto, a.especialidad).costoTotal
          : a.monto
        const costoB = paciente?.plan
          ? paciente.plan.calcularCosto(b.monto, b.especialidad).costoTotal
          : b.monto
        return (costoA - costoB) * factor
        }
      return (new Date(a.fecha) - new Date(b.fecha)) * factor
    })
  }*/
  //temporal, lo dejo aca xq sino molesta en el controller y ademas no tenemos service
 /* ordenarTurnosPorMonto(turnos, filtros, paciente) {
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
*/
}
