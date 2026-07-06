class DashboardPage {
  // Elements
  get breadcrumbTitle() {
    return cy.get('.oxd-topbar-header-breadcrumb h6');
  }

  get breadcrumbModule() {
    return cy.get('.oxd-topbar-header-breadcrumb-module');
  }

  get dashboardGrid() {
    return cy.get('.orangehrm-dashboard-grid');
  }

  get dashboardGridItems() {
    return cy.get('.orangehrm-dashboard-grid .oxd-grid-item');
  }

  get sidebarMenuItem() {
    return (menuName) => cy.get('.oxd-main-menu-item-wrapper').contains(menuName);
  }

  // Actions
  visit() {
    cy.visit('/web/index.php/dashboard/index');
    return this;
  }

  goToMenu(menuName) {
    this.sidebarMenuItem(menuName).click();
    return this;
  }

  // Assertions
  assertOnDashboard() {
    cy.url().should('include', '/dashboard');
    this.breadcrumbTitle.should('contain.text', 'Dashboard');
    this.breadcrumbModule.should('contain.text', 'Dashboard').and('be.visible');
    return this;
  }

  assertWidgetsVisible() {
    cy.get('.oxd-layout-context').should('be.visible');
    this.dashboardGrid.should('exist');
    this.dashboardGridItems.should('have.length.greaterThan', 0);
    cy.contains('Quick Launch').should('be.visible');
    return this;
  }
}

module.exports = new DashboardPage();
