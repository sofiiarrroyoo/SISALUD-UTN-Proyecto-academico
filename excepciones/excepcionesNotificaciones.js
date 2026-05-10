export class NotificacionInexistente extends Error {
    constructor(id) {
        super(`No se encontró la notificación con el ID: ${id}`);
    }
}