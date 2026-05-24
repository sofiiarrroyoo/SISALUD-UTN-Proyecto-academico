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

obtenerNotificaciones(req, res) {
    try {
      const idUsuario = req.params.idUsuario;
      const leidasQuery = req.query.leidas;

      if (leidasQuery !== 'true' && leidasQuery !== 'false') {
        return res.status(400).json({ 
          error: "Debe especificar el parámetro '?leidas=true' o '?leidas=false' en la URL" 
        });
      }
      const quiereLeidas = leidasQuery === 'true';
      const notificaciones = NotificacionesRepository.obtenerPorDestinatarioYEstado(idUsuario, quiereLeidas);
      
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