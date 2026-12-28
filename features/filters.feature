@filter @regression
Feature: Search result filters
  As a shopper
  I want to narrow product search results
  So that I can find items that meet my preferences

  @positive
  Scenario: Shopper filters results by a price range
    Given I open Daraz Nepal's homepage
    When I search Daraz for "headphones"
    And I apply a price range from 100 to 1000
    Then all displayed product prices are within 100 and 1000

  @positive
  Scenario: Shopper filters results by brand
    Given I open Daraz Nepal's homepage
    When I search Daraz for "headphones"
    And I filter the search results by the Anker brand
    Then the selected brand's store is displayed

  @positive
  Scenario: Shopper narrows results to a product category
    Given I open Daraz Nepal's homepage
    When I search Daraz for "headphones"
    And I narrow the search results to the Over-The-Ear Headphones category
    Then Daraz identifies category "Over-The-Ear Headphones" in the page title
