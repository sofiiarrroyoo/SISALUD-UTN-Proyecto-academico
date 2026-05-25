import { EstadoTurno, Estado } from "./EstadoTurno.js"
import { Paciente } from "./paciente.js";
import { TurnoInexistente, TurnoInvalido } from "../excepciones/excepcionesTurnos.js";
export class Turno {     
    constructor({ id, paciente, medico, especialidad, monto, fecha, hora, sede, estadoActual }) {
        this.id = id;
        this.paciente = paciente;       
        this.medico = medico;           
        this.especialidad = especialidad;
        this.monto = monto;
        this.fecha = fecha;             
        this.hora = hora;               
        this.sede = sede;               
        this.estadoActual = estadoActual || Estado.RESERVADO; // Nace directamente reservado
        this.posibleFecha = null;
        this.historialEstados = []

    }

    cambiarEstado(nuevoEstado, usuario, motivo){
        this.estadoActual = nuevoEstado
        const registro = new EstadoTurno(nuevoEstado, usuario, motivo, new Date())
        this.historialEstados.push(registro)
    }

    prepararYReservar(paciente, servicioId) {
        if (servicioId && this.medico) {
            const servicio = this.medico.obtenerServicioPorId(parseInt(servicioId));
            this.especialidad = servicio.nombre;
            this.monto = servicio.costoServicio;
        }
        
        this.reservar(paciente);
    }

    reservar(paciente){
        if (!this.estaDisponible()) {
            console.log("estadoActual:" + this.estadoActual)
            throw new TurnoInvalido("El turno ya no se encuentra disponible para reserva.");
        }
        this.paciente = paciente
        this.cambiarEstado(Estado.RESERVADO, paciente, "Reserva realizada por el paciente");

    }

    validarYCancelar(rol, actor, motivo) {
        if (!this.estaReservado) {
            throw new TurnoInvalido("El turno no se encuentra reservado");
        }

        if (rol === 'PACIENTE') {
            if (this.paciente?.id !== actor.id) {
                throw new TurnoInvalido("El turno no pertenece a este paciente");
            }
        } else if (rol === 'MEDICO') {
            if (!actor.turnos.some(t => t.id === this.id)) {
                throw new TurnoInvalido("El turno no pertenece a este médico");
            }
        } else {
            throw new TurnoInvalido("Rol inválido. Debe especificar 'PACIENTE' o 'MEDICO'.");
        }

        this.medico.liberarEspacioHorario(this.fecha, this.hora)
        this.cambiarEstado(Estado.DISPONIBLE, actor, motivo);
        
    }

    validarYSolicitar(actor, rol, nuevaFecha){
        if (!this.estaReservado) {
            throw new TurnoInvalido("El turno no se encuentra reservado");
        }
        if (rol === 'PACIENTE') {
            actor = PacientesRepository.obtenerPacientePorId(usuarioId);
            if (turno.paciente?.id !== usuarioId) throw new TurnoInvalido("El turno no pertenece a este paciente");
            
        } else if (rol === 'MEDICO') {
            actor = MedicosRepository.obtenerMedicoPorId(usuarioId);
            if (!actor.turnos.some(t => t.id === turnoId)) throw new TurnoInvalido("El turno no pertenece a este médico");
            
        } else {
            return res.status(400).json({ error: "Rol inválido. Debe especificar 'PACIENTE' o 'MEDICO' en el body." });
        }

        this.posibleFecha = nuevaFecha;
    }

    validarYModificarFecha(actor, rol){
        if (turno.estadoActual !== Estado.RESERVADO) {
            throw new TurnoInvalido("El turno no se encuentra reservado");
        }
        if (rol === 'PACIENTE') {
            actor = PacientesRepository.obtenerPacientePorId(usuarioId);
            if (turno.paciente?.id !== usuarioId) throw new TurnoInvalido("El turno no pertenece a este paciente");
        } else if (rol === 'MEDICO') {
            actor = MedicosRepository.obtenerMedicoPorId(usuarioId);
            if (!actor.turnos.some(t => t.id === turnoId)) throw new TurnoInvalido("El turno no pertenece a este médico");
        } else {
            return res.status(400).json({ error: "Rol inválido. Debe especificar 'PACIENTE' o 'MEDICO' en el body." });
        }
        
        this.medico.liberarEspacioHorario(this.fecha, this.hora)
        this.fecha = this.posibleFecha;
    }

    estaDisponible(){
        return this.estadoActual === Estado.DISPONIBLE
    }

    estaReservado(){
        return this.estadoActual === Estado.RESERVADO
    }

    // 1. El turno sabe cuánto vale su precio base (si es 0, se lo pide a su médico)
  obtenerMontoBase() {
    if (this.monto !== 0) return this.monto;

    if (this.especialidad && this.medico) {
      const servicio = this.medico.obtenerServicios().find(
        s => s.nombre === this.especialidad
      );
      return servicio?.costoServicio ?? 0;
    }
    return 0;
  }

  // 2. El turno sabe resolver su situación frente a la cobertura de un paciente
  obtenerDatosCoberturaPara(paciente) {
    const montoBase = this.obtenerMontoBase();

    if (paciente?.plan && this.especialidad) {
      const resultadoCosto = paciente.plan.calcularCosto(montoBase, this.especialidad);
      return {
        cobertura: resultadoCosto.estado,
        costoFinal: resultadoCosto.costoTotal
      };
    }

    // Si no hay plan o especialidad, devolvemos los valores por defecto
    return {
      cobertura: undefined,
      costoFinal: undefined
    };
  }

} 

