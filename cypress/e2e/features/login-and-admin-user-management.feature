Feature: Login and Admin User Management
  Sebagai user OrangeHRM, saya ingin login, memvalidasi dashboard, membuka menu Admin,
  menambahkan user Admin baru, dan memastikan user tersebut tervalidasi di daftar user.

  # Catatan keamanan: username & password TIDAK ditulis langsung di file .feature ini.
  # Kolom "credentialKey" / "newUserKey" hanya berupa alias/kunci, sedangkan nilai
  # sensitifnya (username, password) disimpan & diambil dari fixture
  # (cypress/fixtures/users.json dan cypress/fixtures/newAdminUsers.json) di step definitions.

  Background:
    Given user is on the login page

  @smoke @login @positive
  Scenario Outline: User logs in with valid credentials
    When user logs in using credentials "<credentialKey>"
    Then user should see the dashboard page
    And the dashboard widgets should be displayed correctly

    Examples:
      | credentialKey |
      | validAdmin    |

  @login @negative
  Scenario Outline: User fails to log in with invalid credentials
    When user logs in using credentials "<credentialKey>"
    Then user should see an invalid credentials error message

    Examples:
      | credentialKey |
      | invalidUser   |

  @regression @admin
  Scenario Outline: Add new admin user and validate it appears in the user list
    Given user is logged in with credentials "<credentialKey>"
    And user navigates to Admin page
    When user adds a new system user "<newUserKey>"
    Then the newly created user should appear in the user list

    Examples:
      | credentialKey | newUserKey |
      | validAdmin    | essUser    |
      | validAdmin    | adminUser  |
