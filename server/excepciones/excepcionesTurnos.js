export class TurnoInvalido extends Error {
  constructor(mensaje) {
    super(`Turno Inválido: ${mensaje}`);
  }
}

export class TurnoInexistente extends Error {
  constructor(id) {
    super(`El turno con id: ${id} no existe`);
  }
}