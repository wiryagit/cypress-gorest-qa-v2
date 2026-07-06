class AdminPage {
  // Elements
  get breadcrumbTitle() {
    return cy.get('.oxd-topbar-header-breadcrumb h6');
  }

  get tableFilter() {
    return cy.get('.oxd-table-filter');
  }

  get addButton() {
    return cy.contains('button', 'Add');
  }

  get searchButton() {
    return cy.contains('button', 'Search');
  }

  get tableHeader() {
    return cy.get('.oxd-table-header');
  }

  get tableBody() {
    return cy.get('.oxd-table-body');
  }

  get tableRows() {
    return cy.get('.oxd-table-body .oxd-table-row');
  }

  get usernameFilterInput() {
    return cy.contains('.oxd-label', 'Username').parents('.oxd-input-group').find('input');
  }

  // Actions
  visit() {
    cy.visit('/web/index.php/admin/viewSystemUsers');
    return this;
  }

  clickAdd() {
    this.addButton.click();
    return this;
  }

  searchByUsername(username) {
    this.usernameFilterInput.clear().type(username);
    this.searchButton.click();
    return this;
  }

  // Assertions
  assertOnAdminPage() {
    cy.url().should('include', '/admin/viewSystemUsers');
    this.breadcrumbTitle.should('contain.text', 'Admin');
    this.tableFilter.should('be.visible');
    this.addButton.should('be.visible');
    this.tableHeader.should('be.visible');
    this.tableBody.should('exist');
    return this;
  }

  assertUserInTable(username, role, status) {
    this.tableBody.should('be.visible');
    this.tableRows.should('have.length', 1);
    this.tableRows
      .first()
      .should('contain.text', username)
      .and('contain.text', role)
      .and('contain.text', status);
    return this;
  }
}

module.exports = new AdminPage();
