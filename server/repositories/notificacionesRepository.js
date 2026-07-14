import { NotificacionInexistente } from "../excepciones/excepcionesNotificaciones.js";
import { Notificacion } from "../domain/Notificacion.js";

export class NotificacionesRepository {

  constructor(db) {
    this.collection = db.collection("notificaciones");
  }

  instanciarNotificacion(notiData) {
    const notificacion = new Notificacion(
      notiData.id,
      notiData.destinatario,
      notiData.remitente,
      notiData.mensaje
    );
    notificacion.leida = notiData.leida || false;
    notificacion.fechaHoraCreacion = notiData.fechaHoraCreacion || new Date();

    if (notiData._id) {
      notificacion._id = notiData._id;
    }

    return notificacion;
  }

  async obtenerSiguienteId() {
    const ultimaNoti = await this.collection.find().sort({ id: -1 }).limit(1).toArray();
    return ultimaNoti.length > 0 ? ultimaNoti[0].id + 1 : 1;
  }

  async agregarNotificacion(notificacion) {
    if (!notificacion.id) {
      notificacion.id = await this.obtenerSiguienteId();
    }

    await this.collection.insertOne({
      id: notificacion.id,
      destinatario: notificacion.destinatario,
      remitente: notificacion.remitente,
      mensaje: notificacion.mensaje,
      leida: notificacion.leida,
      fechaHoraCreacion: notificacion.fechaHoraCreacion
    });

    return notificacion;
  }

  async listar() {
    const notificacionesData = await this.collection.find({}).toArray();
    return notificacionesData.map(notiData => this.instanciarNotificacion(notiData));
  }

  async obtenerNotificacionPorId(id) {
    const notiData = await this.collection.findOne({ id: parseInt(id) });

    if (!notiData) {
      throw new NotificacionInexistente(id);
    }

    return this.instanciarNotificacion(notiData);
  }

  async obtenerPorDestinatarioYEstado(idUsuario, estadoLeida) {
    const notificacionesData = await this.collection.find({
      destinatario: idUsuario,
      leida: estadoLeida
    }).toArray();

    return notificacionesData.map(notiData => this.instanciarNotificacion(notiData));
  }

  async guardarNotificacion(notificacionActualizada) {
    await this.collection.updateOne(
      { id: parseInt(notificacionActualizada.id) },
      {
        $set: {
          destinatario: notificacionActualizada.destinatario,
          remitente: notificacionActualizada.remitente,
          mensaje: notificacionActualizada.mensaje,
          leida: notificacionActualizada.leida,
          fechaHoraCreacion: notificacionActualizada.fechaHoraCreacion
        }
      }
    );

    return notificacionActualizada;
  }

  async borrar(notificacion) {
    await this.collection.deleteOne({ id: parseInt(notificacion.id) });
  }
}