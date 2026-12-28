@sort @regression
Feature: Sort search results by price
  As a shopper
  I want to sort products by price
  So that I can compare lower- and higher-priced options

  Scenario Outline: Shopper sorts products by price
    Given I open Daraz Nepal's homepage
    When I search Daraz for "headphones"
    And I sort products by price in "<direction>" order
    Then the first displayed product prices are in "<direction>" order

    Examples: Price sorting directions
      | direction  |
      | ascending  |
      | descending |
