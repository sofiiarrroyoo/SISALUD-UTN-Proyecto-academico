import { Estado } from "./EstadoTurno.js";

export class Usuario {
  constructor(id, nombre, apellido, email) {

    this.id = id;
    this.nombre = nombre;
    this.apellido = apellido;
    this.email = email;
    this.notificaciones = [];
  }

  recibirNotificacion(notificacion) {
    this.notificaciones.push(notificacion);
  }

  obtenerNotificacionesNoLeidas() {
    return this.notificaciones.filter(notificacion => notificacion.leida === false);
  }

  obtenerNotificacionesLeidas() {
    return this.notificaciones.filter(notificacion => notificacion.leida === true);
  }

  cancelarTurno(turno, motivo) {
    //Armamos la fecha y hora real del turno para compararla con el momento actual
    const fechaHoraTurno = new Date(`${turno.fecha}T${turno.hora}`);
    const ahora = new Date();

    //Calculamos la diferencia en milisegundos y la pasamos a horas
    const diferenciaMs = fechaHoraTurno - ahora;
    const horasAnticipacion = diferenciaMs / (1000 * 60 * 60);

    //Validamos que haya al menos 1 hora de anticipación para cancelar el turno
    if (horasAnticipacion < 1) {
      throw new Error("Los turnos solo pueden cancelarse con al menos 1 hora de anticipación.");
    }
    turno.cambiarEstado(Estado.CANCELADO, this, motivo);
  }
}