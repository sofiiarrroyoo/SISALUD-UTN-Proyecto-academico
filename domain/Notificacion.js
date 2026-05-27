export class Notificacion {
    constructor(id, destinatario, remitente, mensaje) {
        this.id = id;
        this.destinatario = destinatario;
        this.remitente = remitente;
        this.mensaje = mensaje;
        this.fechaHoraCreacion = new Date();
        this.leida = false;
    }

    marcarComoLeida() {
        this.leida = true;
    }

    static porReserva(turno, paciente) {
    const destinatario = `MEDICO${turno.medico.id}`;
    const mensaje = `El paciente ${paciente.nombre} ha reservado un turno de ${turno.especialidad} para el ${turno.fecha} a las ${turno.hora}.`;
    return new Notificacion(null, destinatario, "Sistema", mensaje);
  }


    static porCancelacion(rol, turno, actor, motivo) {
        if (rol === 'PACIENTE' && turno.medico) {
        const destinatario = `MEDICO${turno.medico.id}`;
        const mensaje = `El paciente ${actor.nombre} canceló su turno del ${turno.fecha}. Motivo: ${motivo}`;
        return new Notificacion(null, destinatario, "Sistema", mensaje);
        } 
        
        if (rol === 'MEDICO' && turno.paciente) {
        const destinatario = `PACIENTE${turno.paciente.id}`;
        const mensaje = `El médico ${actor.nombre} tuvo que cancelar su turno del ${turno.fecha}. Motivo: ${motivo}`;
        return new Notificacion(null, destinatario, "Sistema", mensaje);
        }

       
        return null; 
  }
}
