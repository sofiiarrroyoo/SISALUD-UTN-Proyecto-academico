export class PacienteInvalido extends Error {
  constructor(mensaje) {
    super(`Paciente Inválido: ${mensaje}`);
  }
}

export class PacienteInexistente extends Error {
  constructor(id) {
    super(`El Paciente con id: ${id} no existe`);
  }
}