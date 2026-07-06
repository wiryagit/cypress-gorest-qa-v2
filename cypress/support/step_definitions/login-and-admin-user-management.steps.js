const { Given, When, Then } = require('@badeball/cypress-cucumber-preprocessor');

const LoginPage = require('../../pages/LoginPage');
const DashboardPage = require('../../pages/DashboardPage');
const AdminPage = require('../../pages/AdminPage');
const AddUserPage = require('../../pages/AddUserPage');

// Background
Given('user is on the login page', function () {
  LoginPage.visit();
});

// Login (positive & negative)
When('user logs in using credentials {string}', function (credentialKey) {
  cy.fixture('users').then((users) => {
    const credential = users[credentialKey];
    expect(credential, `fixture "users.json" harus punya key "${credentialKey}"`).to.exist;
    LoginPage.login(credential.username, credential.password);
  });
});

Then('user should see the dashboard page', function () {
  DashboardPage.assertOnDashboard();
  cy.screenshot('01-dashboard-after-login');
});

Then('the dashboard widgets should be displayed correctly', function () {
  DashboardPage.assertWidgetsVisible();
  cy.screenshot('02-dashboard-widgets-validated');
});

Then('user should see an invalid credentials error message', function () {
  LoginPage.assertInvalidCredentialsErrorVisible();
  cy.url().should('include', '/auth/login');
  cy.screenshot('00-negative-invalid-login');
});

// Logged in via session (reused across the Admin User Management scenario)
Given('user is logged in with credentials {string}', function (credentialKey) {
  cy.fixture('users').then((users) => {
    const credential = users[credentialKey];
    expect(credential, `fixture "users.json" harus punya key "${credentialKey}"`).to.exist;

    // cy.session di-cache berdasarkan kombinasi username/password agar test lebih
    // cepat & stabil, tanpa perlu login ulang lewat UI di setiap scenario.
    cy.session([credential.username, credential.password], () => {
      LoginPage.visit().login(credential.username, credential.password);
      cy.url().should('include', '/dashboard');
    });

    DashboardPage.visit();
  });
});

Given('user navigates to Admin page', function () {
  DashboardPage.goToMenu('Admin');
  AdminPage.assertOnAdminPage();
  cy.screenshot('03-admin-system-users-page');
});

// Add new admin user
When('user adds a new system user {string}', function (newUserKey) {
  cy.fixture('newAdminUsers').then((newAdminUsers) => {
    const userData = newAdminUsers[newUserKey];
    expect(userData, `fixture "newAdminUsers.json" harus punya key "${newUserKey}"`).to.exist;

    // Username dibuat unik setiap run agar tidak bentrok dengan data sebelumnya.
    const uniqueUsername = `${userData.usernamePrefix}_${Date.now()}`;

    this.generatedUser = { ...userData, username: uniqueUsername };

    AdminPage.clickAdd();
    AddUserPage.assertFormLoaded();
    cy.screenshot('04-add-user-form-empty');

    // Validasi: submit form kosong harus memunculkan pesan required.
    AddUserPage.clickSave();
    AddUserPage.assertRequiredValidationShown();
    cy.screenshot('05-add-user-form-validation-required');

    // Isi form dengan data dari fixture.
    AddUserPage.fillNewUserForm({
      role: userData.role,
      employeeName: userData.employeeName,
      status: userData.status,
      username: uniqueUsername,
      password: userData.password,
    });
    cy.screenshot('06-add-user-form-filled');

    AddUserPage.assertNoVisibleFieldErrors();
    AddUserPage.clickSave();

    cy.url().should('include', '/admin/viewSystemUsers');
    cy.screenshot('07-after-save-back-to-system-users');
  });
});

Then('the newly created user should appear in the user list', function () {
  const { username, role, status } = this.generatedUser;

  AdminPage.searchByUsername(username);
  AdminPage.assertUserInTable(username, role, status);
  cy.screenshot('08-new-user-found-in-table');
});
