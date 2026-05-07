import { describe, test, expect, beforeEach } from "vitest"
import { TurnosRepository } from "../repositories/TurnosRepository.js"
import { Turno } from "../domain/Turno.js"
import { Estado } from "../domain/EstadoTurno.js"
//para probar lo de paginacion y un poco buscarturnos
//probado con coleccion de postman
// Limpiamos el repo antes de cada test
beforeEach(() => {
    TurnosRepository.turnos = []
})

const crearTurno = (overrides = {}) => {
    const turno = new Turno({
        fecha: "2026-06-01",
        hora: "10:00",
        monto: 1000,
        especialidad: "cardiologia",
        ...overrides
    })
    return TurnosRepository.agregarTurno(turno)
}

describe("TurnosRepository - obtenerPaginados", () => {

    test("devuelve solo turnos disponibles", () => {
        const turno1 = crearTurno()
        const turno2 = crearTurno()
        turno2.estadoActual = Estado.RESERVADO

        const resultado = TurnosRepository.obtenerPaginados(1, 10, {})

        expect(resultado.turnos).toHaveLength(1)
        expect(resultado.turnos[0].id).toBe(turno1.id)
    })

    test("filtra por especialidad", () => {
        crearTurno({ especialidad: "cardiologia" })
        crearTurno({ especialidad: "neurologia" })

        const resultado = TurnosRepository.obtenerPaginados(1, 10, { especialidad: "cardiologia" })

        expect(resultado.turnos).toHaveLength(1)
        expect(resultado.turnos[0].especialidad).toBe("cardiologia")
    })

    test("pagina correctamente", () => {
        crearTurno()
        crearTurno()
        crearTurno()

        const resultado = TurnosRepository.obtenerPaginados(1, 2, {})

        expect(resultado.turnos).toHaveLength(2)
        expect(resultado.totalTurnos).toBe(3)
    })

    test("devuelve la segunda pagina", () => {
        crearTurno()
        crearTurno()
        crearTurno()

        const resultado = TurnosRepository.obtenerPaginados(2, 2, {})

        expect(resultado.turnos).toHaveLength(1)
    })

})