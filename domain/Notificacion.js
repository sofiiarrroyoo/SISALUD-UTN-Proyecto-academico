export class Notificacion {
  constructor(id, mensaje, fecha = new Date()) {
    this.id = id;
    this.mensaje = mensaje;
    this.fecha = fecha;
    this.leida = false;
  }

  marcarComoLeida() {
    this.leida = true;
  }
}