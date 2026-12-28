import { expect } from "@playwright/test";
import { Then, When } from "@cucumber/cucumber";
import locators from "../locators/locators.json";
import { searchForProduct } from "../pages/search";
import { CustomWorld } from "../support/world";

When(
  "I search Daraz for {string}",
  async function (this: CustomWorld, searchTerm: string) {
    await searchForProduct(this.getPage(), searchTerm);
  }
);

Then(
  "the results page identifies the search term {string}",
  async function (this: CustomWorld, searchTerm: string) {
    await expect(
      this.getPage().getByRole("heading", {
        name: searchTerm,
        exact: true
      })
    ).toBeVisible();
  }
);

Then(
  "the results page displays an item count",
  async function (this: CustomWorld) {
    await expect(
      this
        .getPage()
        .getByText(new RegExp(locators.search.resultCountPattern))
    ).toBeVisible();
  }
);
