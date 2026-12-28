import { expect } from "@playwright/test";
import { Then, When } from "@cucumber/cucumber";
import {
  applyPriceRange,
  filterByBrand,
  filterByCategory,
  getDisplayedProductPrices,
  sortByPrice
} from "../pages/catalog";
import { catalogTestData } from "../test-data/testData";
import { CustomWorld } from "../support/world";

When(
  "I apply a price range from {int} to {int}",
  async function (this: CustomWorld, minimum: number, maximum: number) {
    await applyPriceRange(this.getPage(), minimum, maximum);
  }
);

Then(
  "all displayed product prices are within {int} and {int}",
  async function (this: CustomWorld, minimum: number, maximum: number) {
    await expect(this.getPage()).toHaveURL(
      new RegExp(`[?&]price=${minimum}-${maximum}(?:&|$)`)
    );
    await expect
      .poll(
        async () => {
          const prices = await getDisplayedProductPrices(this.getPage());
          return (
            prices.length > 0 &&
            prices.every((price) => price >= minimum && price <= maximum)
          );
        },
        { timeout: 15_000 }
      )
      .toBe(true);
  }
);

When(
  "I filter the search results by the Anker brand",
  async function (this: CustomWorld) {
    await filterByBrand(this.getPage());
  }
);

Then(
  "the selected brand's store is displayed",
  async function (this: CustomWorld) {
    await expect(
      this.getPage().getByRole("heading", {
        name: catalogTestData.brandHeading,
        exact: true
      })
    ).toBeVisible();
  }
);

When(
  "I narrow the search results to the Over-The-Ear Headphones category",
  async function (this: CustomWorld) {
    await filterByCategory(this.getPage());
  }
);

Then(
  "Daraz identifies category {string} in the page title",
  async function (this: CustomWorld, category: string) {
    await expect(this.getPage()).toHaveTitle(
      new RegExp(category, "i")
    );
  }
);

When(
  "I sort products by price in {string} order",
  async function (this: CustomWorld, direction: string) {
    if (direction !== "ascending" && direction !== "descending") {
      throw new Error(`Unsupported price sort direction "${direction}".`);
    }

    await sortByPrice(this.getPage(), direction);
  }
);

Then(
  "the first displayed product prices are in {string} order",
  async function (this: CustomWorld, direction: string) {
    if (direction !== "ascending" && direction !== "descending") {
      throw new Error(`Unsupported price sort direction "${direction}".`);
    }

    await expect
      .poll(
        async () => {
          const prices = (await getDisplayedProductPrices(this.getPage())).slice(
            0,
            10
          );
          if (prices.length < 2) {
            return false;
          }

          return prices.slice(1).every((price, index) =>
            direction === "ascending"
              ? prices[index] <= price
              : prices[index] >= price
          );
        },
        { timeout: 15_000 }
      )
      .toBe(true);
  }
);
