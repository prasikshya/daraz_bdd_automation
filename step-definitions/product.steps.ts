import { expect } from "@playwright/test";
import { Then, When } from "@cucumber/cucumber";
import locators from "../locators/locators.json";
import { openProductFromSearchResults } from "../pages/product";
import { productTestData } from "../test-data/testData";
import { CustomWorld } from "../support/world";

When(
  "I open the observed headphone product",
  async function (this: CustomWorld) {
    await openProductFromSearchResults(
      this.getPage(),
      productTestData.headphoneTitle
    );
  }
);

Then(
  "the headphone product title is displayed",
  async function (this: CustomWorld) {
    await expect(
      this.getPage().getByRole("heading", {
        name: productTestData.headphoneTitle,
        exact: true
      })
    ).toBeVisible();
  }
);

Then("a product price is displayed", async function (this: CustomWorld) {
  await expect(
    this.getPage().getByText(new RegExp(locators.product.pricePattern)).first()
  ).toBeVisible();
});

Then(
  "the product is available to add to the cart",
  async function (this: CustomWorld) {
    const addToCartButton = this.getPage().getByRole("button", {
      name: locators.product.addToCartButtonName,
      exact: true
    });

    await expect(addToCartButton).toBeVisible();
    await expect(addToCartButton).toBeEnabled();
  }
);
