Feature: Daraz account login form
  As a visitor
  I want to sign in using my password
  So that I can access my account

  @login @smoke @positive @form
  Scenario: Visitor can see the password login form
    Given I open Daraz Nepal's password login form
    Then the phone or email field is available
    And the password field is available
    And the password entry is masked
    And the login button is available

  @login @positive @credential-login
  Scenario: Customer signs in with configured password credentials
    Given I open Daraz Nepal's password login form
    When I submit my configured credentials and complete any verification manually
    Then the password login form is dismissed
