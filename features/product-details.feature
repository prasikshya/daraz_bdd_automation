@product @regression @positive
Feature: Product details
  As a shopper
  I want to review a product's key details
  So that I can decide whether it is available to buy

  Scenario: Shopper reviews a headphone product
    Given I open Daraz Nepal's homepage
    When I search Daraz for "headphones"
    And I open the observed headphone product
    Then the headphone product title is displayed
    And a product price is displayed
    And the product is available to add to the cart
