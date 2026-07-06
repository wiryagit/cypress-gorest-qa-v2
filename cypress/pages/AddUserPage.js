class AddUserPage {
  // Elements
  get formTitle() {
    return cy.contains('h6', 'Add User');
  }

  get saveButton() {
    return cy.contains('button', 'Save');
  }

  get requiredMessages() {
    return cy.get('.oxd-input-group__message');
  }

  fieldByLabel(labelText) {
    return cy.contains('.oxd-label', labelText).parents('.oxd-input-group').find('input');
  }

  dropdownByLabel(labelText) {
    return cy.contains('.oxd-label', labelText).parents('.oxd-input-group').find('.oxd-select-text');
  }

  // Actions
  assertFormLoaded() {
    cy.url().should('include', '/admin/saveSystemUser');
    this.formTitle.should('be.visible');
    return this;
  }

  clickSave() {
    this.saveButton.click();
    return this;
  }

  assertRequiredValidationShown() {
    this.requiredMessages.should('have.length.greaterThan', 0).and('contain.text', 'Required');
    return this;
  }

  selectDropdownOption(labelText, optionText) {
    this.dropdownByLabel(labelText).click();
    cy.get('.oxd-select-dropdown').should('be.visible').contains(optionText).click();
    return this;
  }

  fillEmployeeName(employeeName) {
    cy.intercept('GET', '**/api/v2/pim/employees**').as('searchEmployees');

    this.fieldByLabel('Employee Name').clear().type(employeeName, { delay: 50 });
    cy.wait('@searchEmployees');

    cy.get('.oxd-autocomplete-dropdown', { timeout: 10000 })
      .should('be.visible')
      .find('.oxd-autocomplete-option')
      .contains(employeeName)
      .should('be.visible')
      .click();

    this.fieldByLabel('Employee Name').invoke('val').should('include', employeeName);
    return this;
  }

  fillField(labelText, value) {
    this.fieldByLabel(labelText).clear().type(value, { delay: 20 });
    return this;
  }

  fillNewUserForm({ role, employeeName, status, username, password }) {
    this.selectDropdownOption('User Role', role);
    this.fillEmployeeName(employeeName);
    this.selectDropdownOption('Status', status);
    this.fillField('Username', username);
    this.fillField('Password', password);
    this.fillField('Confirm Password', password);
    return this;
  }

  assertNoVisibleFieldErrors() {
    cy.get('body').should(($body) => {
      const visibleErrors = $body
        .find('.oxd-input-field-error-message')
        .filter((_, el) => Cypress.dom.isVisible(el));
      expect(visibleErrors.length, 'jumlah pesan error yang terlihat').to.eq(0);
    });
    return this;
  }
}

module.exports = new AddUserPage();
