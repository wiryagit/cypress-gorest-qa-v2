import 'cypress-mochawesome-reporter/register';
import './commands';

Cypress.on('uncaught:exception', () => {
  return false;
});


afterEach(function () {
  if (this.currentTest && this.currentTest.state === 'failed') {
    const specName = Cypress.spec.name.replace(/\.feature$/, '');
    const testName = this.currentTest.title.replace(/[^a-zA-Z0-9-_ ]/g, '');
    cy.screenshot(`FAILED -- ${specName} -- ${testName}`, { capture: 'runner' });
  }
});
