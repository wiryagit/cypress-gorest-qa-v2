class LoginPage {
  // Elements
  get usernameInput() {
    return cy.get('input[name="username"]');
  }

  get passwordInput() {
    return cy.get('input[name="password"]');
  }

  get submitButton() {
    return cy.get('button[type="submit"]');
  }

  get errorAlert() {
    return cy.get('.oxd-alert-content-text');
  }

  // Actions
  visit() {
    cy.visit('/web/index.php/auth/login');
    return this;
  }

  login(username, password) {
    this.usernameInput.should('be.visible').clear().type(username);
    this.passwordInput.should('be.visible').clear().type(password);
    this.submitButton.click();
    return this;
  }

  // Assertions
  assertInvalidCredentialsErrorVisible() {
    this.errorAlert.should('be.visible').and('contain.text', 'Invalid credentials');
    return this;
  }
}

module.exports = new LoginPage();
