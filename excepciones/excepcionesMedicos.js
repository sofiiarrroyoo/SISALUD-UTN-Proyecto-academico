export class MedicoInvalido extends Error {
  constructor(mensaje) {
    super(`Medico Inválido: ${mensaje}`);
  }
}

export class MedicoInexistente extends Error {
  constructor(id) {
    super(`El Medico con id: ${id} no existe`);
  }
}