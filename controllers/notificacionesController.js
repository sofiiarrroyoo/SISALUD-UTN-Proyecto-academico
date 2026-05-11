import { NotificacionesRepository } from "../repositories/notificacionesRepository.js";
import { NotificacionInexistente } from "../excepciones/excepcionesNotificaciones.js";

const aNotificacionRest = (datosNotificacion) => {
  return {
    id: datosNotificacion.id,
    destinatario: datosNotificacion.destinatario,
    remitente: datosNotificacion.remitente,
    mensaje: datosNotificacion.mensaje,
    fechaHoraCreacion: datosNotificacion.fechaHoraCreacion,
    leida: datosNotificacion.leida
  };
};

export const NotificacionesController = {

  obtenerNoLeidas(req, res) {
    try {
      const idUsuario = req.params.idUsuario;
      const notificaciones = NotificacionesRepository.obtenerNoLeidasPorDestinatario(idUsuario);
      
      res.status(200).json(notificaciones.map(aNotificacionRest));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  },

  obtenerLeidas(req, res) {
    try {
      const idUsuario = req.params.idUsuario;
      const notificaciones = NotificacionesRepository.obtenerLeidasPorDestinatario(idUsuario);
      
      res.status(200).json(notificaciones.map(aNotificacionRest));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  },

  marcarComoLeida(req, res) {
    try {
      const idNotificacion = parseInt(req.params.idNotificacion);
      const notificacion = NotificacionesRepository.obtenerNotificacionPorId(idNotificacion);
      
      notificacion.marcarComoLeida();
      
      NotificacionesRepository.guardarNotificacion(notificacion);
      
      res.status(200).json({ 
        mensaje: "Notificación marcada como leida", 
        notificacion: aNotificacionRest(notificacion)
      });
      
    } catch (error) {
      if (error instanceof NotificacionInexistente) {
        return res.status(404).json({ error: error.message });
      }
      console.error(error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  }
};