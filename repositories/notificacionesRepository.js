import { remove } from "lodash-es";
import { NotificacionInexistente } from "../excepciones/excepcionesNotificaciones.js"; 
import { Notificacion } from "../domain/Notificacion.js";

/*
let notificacionPrueba1 = new Notificacion(1, "Paciente1", "Sistema", "Su turno para Cardiología ha sido reservado con éxito.");
let notificacionPrueba2 = new Notificacion(2, "Paciente2", "Dr. Simi", "Estimado paciente, me veo obligado a cancelar el turno del día 15.");
notificacionPrueba2.marcarComoLeida();
let notificacionPrueba3 = new Notificacion(3, "Paciente3", "Sistema", "Recordatorio: Mañana a las 14:00 tiene un turno programado.");
*/

export const NotificacionesRepository = {
  //notificaciones: [notificacionPrueba1, notificacionPrueba2, notificacionPrueba3],
  notificaciones: [],

  agregarNotificacion(notificacion) {
    notificacion.id = this.obtenerSiguienteId();
    this.notificaciones.push(notificacion);
    return notificacion;
  },

  listar() {
    return this.notificaciones;
  },

  obtenerNotificacionPorId(id) {
    const notificacion = this.notificaciones.find(n => n.id === id);
    if (!notificacion) {
      throw new NotificacionInexistente(id);
    }
    return notificacion;
  },

  obtenerNoLeidasPorDestinatario(idDestinatario) {
    return this.notificaciones.filter(n => n.destinatario === idDestinatario && !n.leida);
  },

  obtenerLeidasPorDestinatario(idDestinatario) {
    return this.notificaciones.filter(n => n.destinatario === idDestinatario && n.leida);
  },

  guardarNotificacion(notificacionActualizada) {
    remove(this.notificaciones, n => n.id === notificacionActualizada.id);
    this.notificaciones.push(notificacionActualizada);
    return notificacionActualizada;
  },

  borrar(notificacion) {
    remove(this.notificaciones, n => n.id === notificacion.id);
  },

  obtenerSiguienteId() {
    if (this.notificaciones.length === 0) {
      return 1;
    }
    const maxId = Math.max(...this.notificaciones.map(n => n.id));
    return maxId + 1;
  }
};