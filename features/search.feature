Feature: Product search
  As a shopper
  I want to search Daraz by product keywords
  So that I can browse matching or suggested items

  @search
  Scenario Outline: Shopper receives a results response for a search term
    Given I open Daraz Nepal's homepage
    When I search Daraz for "<searchTerm>"
    Then the results page identifies the search term "<searchTerm>"
    And the results page displays an item count

    @smoke @positive @regression
    Examples: Common product search
      | searchTerm |
      | headphones |

    @negative @regression
    Examples: Uncommon search term
      | searchTerm         |
      | zzqvnoresult82931 |
