import { expect } from "@playwright/test";
import { Given, Then, When } from "@cucumber/cucumber";
import locators from "../locators/locators.json";
import {
  addProductToCart,
  getCartItemRow,
  getCartSubtotal,
  openCart,
  removeCartItem,
  selectCartItem,
  setCartItemQuantity
} from "../pages/cart";
import { openProductVariantWithStock } from "../pages/product";
import { productTestData } from "../test-data/testData";
import { CustomWorld } from "../support/world";

Given(
  "my cart is empty before the cart scenario",
  async function (this: CustomWorld) {
    const page = this.getPage();
    await openCart(page);
    const loginLink = page.getByRole("link", {
      name: locators.authentication.loginLinkName,
      exact: true
    });
    if (await loginLink.isVisible()) {
      throw new Error(
        'The saved Daraz session is not authenticated or has expired. Run "npm run auth:setup" to sign in again.'
      );
    }

    await expect(
      page.getByText(locators.cart.emptyMessage, { exact: true })
    ).toBeVisible();
  }
);

When(
  "I open the verified headphone option with stock for {int} units",
  async function (this: CustomWorld, quantity: number) {
    this.cartTestVariantName = await openProductVariantWithStock(
      this.getPage(),
      productTestData.greenHeadphoneVariantUrl,
      productTestData.headphoneTitle,
      productTestData.headphoneVariantColor,
      quantity
    );
  }
);

When(
  "I add the headphone product to my cart",
  async function (this: CustomWorld) {
    this.cartTestItemAdded = true;
    await addProductToCart(this.getPage());
  }
);

Then(
  "the headphone product is visible in my cart",
  async function (this: CustomWorld) {
    const cartItem = getCartItemRow(this.getPage(), productTestData.headphoneTitle);
    await expect(cartItem).toBeVisible();
    if (!this.cartTestVariantName) {
      throw new Error("The selected headphone color was not recorded.");
    }

    await expect(cartItem).toContainText(this.cartTestVariantName);
  }
);

When(
  "I update the headphone quantity to {int}",
  async function (this: CustomWorld, quantity: number) {
    const page = this.getPage();
    await selectCartItem(page, productTestData.headphoneTitle);
    await expect
      .poll(() => getCartSubtotal(page), { timeout: 15_000 })
      .toBeGreaterThan(0);
    this.cartTestInitialSubtotal = await getCartSubtotal(page);
    this.cartTestQuantity = quantity;

    await setCartItemQuantity(page, productTestData.headphoneTitle, quantity);
    await expect(
      getCartItemRow(page, productTestData.headphoneTitle).locator(
        locators.cart.quantityInputSelector
      )
    ).toHaveValue(String(quantity));
  }
);

Then(
  "the cart subtotal reflects the selected quantity",
  async function (this: CustomWorld) {
    if (
      this.cartTestInitialSubtotal === undefined ||
      this.cartTestQuantity === undefined
    ) {
      throw new Error("The cart quantity and initial subtotal were not recorded.");
    }

    await expect
      .poll(() => getCartSubtotal(this.getPage()), { timeout: 15_000 })
      .toBe(this.cartTestInitialSubtotal * this.cartTestQuantity);
  }
);

When(
  "I remove the headphone product from my cart",
  async function (this: CustomWorld) {
    await removeCartItem(this.getPage(), productTestData.headphoneTitle);
  }
);

Then(
  "the cart no longer contains the headphone product",
  async function (this: CustomWorld) {
    await expect(
      getCartItemRow(this.getPage(), productTestData.headphoneTitle)
    ).toHaveCount(0);
    await expect(
      this.getPage().getByText(locators.cart.emptyMessage, { exact: true })
    ).toBeVisible();
  }
);
