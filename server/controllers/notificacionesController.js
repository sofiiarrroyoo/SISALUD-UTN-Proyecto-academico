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

export class NotificacionesController {

  constructor(notificacionesRepository) {
    this.notificacionesRepository = notificacionesRepository;
  }

  obtenerNotificaciones = async (req, res) => {
    try {
      const idUsuario = req.params.idUsuario;
      const leidasQuery = req.query.leidas;

      if (leidasQuery !== 'true' && leidasQuery !== 'false') {
        return res.status(400).json({
          error: "Debe especificar el parámetro '?leidas=true' o '?leidas=false' en la URL"
        });
      }
      const quiereLeidas = leidasQuery === 'true';

      const notificaciones = await this.notificacionesRepository.obtenerPorDestinatarioYEstado(idUsuario, quiereLeidas);

      return res.status(200).json(notificaciones.map(aNotificacionRest));

    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Error interno del servidor" });
    }
  }

  marcarComoLeida = async (req, res) => {
    try {
      const idNotificacion = parseInt(req.params.idNotificacion);

      const notificacion = await this.notificacionesRepository.obtenerNotificacionPorId(idNotificacion);

      notificacion.marcarComoLeida();

      await this.notificacionesRepository.guardarNotificacion(notificacion);

      return res.status(200).json({
        mensaje: "Notificación marcada como leida",
        notificacion: aNotificacionRest(notificacion)
      });

    } catch (error) {
      if (error instanceof NotificacionInexistente) {
        return res.status(404).json({ error: error.message });
      }
      console.error(error);
      return res.status(500).json({ error: "Error interno del servidor" });
    }
  }
}