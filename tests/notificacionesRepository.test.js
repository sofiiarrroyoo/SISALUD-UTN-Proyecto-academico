import { describe, test, expect, beforeEach } from "vitest"
import { NotificacionesRepository } from "../repositories/notificacionesRepository.js"
import { Notificacion } from "../domain/Notificacion.js"
import { NotificacionInexistente } from "../excepciones/excepcionesNotificaciones.js"

beforeEach(() => {
    NotificacionesRepository.notificaciones = []
})

const crearNotificacion = (destinatario = "1", overrides = {}) => {
    const notificacion = new Notificacion(null, destinatario, "Sistema", "Mensaje de prueba")
    Object.assign(notificacion, overrides)
    return NotificacionesRepository.agregarNotificacion(notificacion)
}

describe("NotificacionesRepository", () => {

    test("devuelve solo las notificaciones sin leer de un destinatario específico", () => {
        crearNotificacion("1", { leida: false })
        crearNotificacion("1", { leida: true })
        crearNotificacion("2", { leida: false }) 

        const resultado = NotificacionesRepository.obtenerNoLeidasPorDestinatario("1")

        expect(resultado).toHaveLength(1)
        expect(resultado[0].leida).toBe(false)
        expect(resultado[0].destinatario).toBe("1")
    })

    test("devuelve solo las notificaciones leídas de un destinatario específico", () => {
        crearNotificacion("1", { leida: false })
        crearNotificacion("1", { leida: true })
        crearNotificacion("2", { leida: true }) // Otro destinatario

        const resultado = NotificacionesRepository.obtenerLeidasPorDestinatario("1")

        expect(resultado).toHaveLength(1)
        expect(resultado[0].leida).toBe(true)
        expect(resultado[0].destinatario).toBe("1")
    })

    test("obtiene correctamente una notificación por su ID", () => {
        const notiGuardada = crearNotificacion("1")

        const resultado = NotificacionesRepository.obtenerNotificacionPorId(notiGuardada.id)

        expect(resultado).toBeDefined()
        expect(resultado.id).toBe(notiGuardada.id)
    })

    test("lanza un error si se busca una notificación con un ID inexistente", () => {
        expect(() => NotificacionesRepository.obtenerNotificacionPorId(999))
            .toThrow(NotificacionInexistente)
    })

    test("actualiza correctamente el estado al marcar una notificación como leída", () => {
        const notificacion = crearNotificacion("1")
        expect(notificacion.leida).toBe(false)

        notificacion.marcarComoLeida()
        NotificacionesRepository.guardarNotificacion(notificacion)

        const resultado = NotificacionesRepository.obtenerNotificacionPorId(notificacion.id)
        expect(resultado.leida).toBe(true)
        expect(NotificacionesRepository.listar()).toHaveLength(1) 
    })

})