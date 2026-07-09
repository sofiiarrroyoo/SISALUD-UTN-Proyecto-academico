describe('template test-Reservar_Turno', () => {
  it('passes', () => {
    cy.visit('localhost:3001')
    cy.get('#root button.hero-cta-button').click();
    cy.get('#root button:nth-child(1) span.step-tipo-icono').click();
    cy.get('#root button:nth-child(3)').click();
    cy.get('#root ul.step-busqueda-resultados li:nth-child(1)').click();
    cy.get('#root button.step-servicio-chip').click();
    cy.get('#root div.step-botones button.btn-primario').click();
    cy.get('#root button.react-calendar__navigation__next-button').click();
    cy.get('#root button.fecha-disponible').click();
    cy.get('#root button.btn-primario').click();
    cy.get('#root div[aria-label="Horario 10:00 en Sede Campus. Costo: $0."] p:nth-child(3)').click();
    cy.get('#root button.btn-primario').click();
    cy.get('#root div.step-modal-botones button.btn-primario').click();
  })
})