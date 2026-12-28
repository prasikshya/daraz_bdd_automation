@cart @authenticated @regression
Feature: Shopping cart
  As a signed-in shopper
  I want to manage products in my cart
  So that I can review the selected items before checkout

  @positive
  Scenario: Shopper updates and removes a headphone product
    Given my cart is empty before the cart scenario
    And I open Daraz Nepal's homepage
    When I search Daraz for "headphones"
    And I open the observed headphone product
    And I open the verified headphone option with stock for 2 units
    And I add the headphone product to my cart
    Then the headphone product is visible in my cart
    When I update the headphone quantity to 2
    Then the cart subtotal reflects the selected quantity
    When I remove the headphone product from my cart
    Then the cart no longer contains the headphone product
