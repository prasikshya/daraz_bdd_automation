import { expect } from "@playwright/test";
import type { Locator, Page } from "playwright";
import locators from "../locators/locators.json";
import { cartTestData } from "../test-data/testData";
import { parsePriceText } from "./price";

export function getCartItemRow(page: Page, productTitle: string): Locator {
  return page.locator(locators.cart.itemRowSelector).filter({
    has: page.getByRole("link", { name: productTitle, exact: true })
  });
}

export async function openCart(page: Page): Promise<void> {
  await page.goto(cartTestData.cartUrl);
}

export async function addProductToCart(page: Page): Promise<void> {
  await page
    .getByRole("button", {
      name: locators.product.addToCartButtonName,
      exact: true
    })
    .click();

  await openCart(page);
  await page.reload();
}

export async function selectCartItem(
  page: Page,
  productTitle: string
): Promise<void> {
  const row = getCartItemRow(page, productTitle);
  const checkbox = row.getByRole("checkbox");
  if ((await checkbox.count()) !== 1) {
    throw new Error(`Could not identify one cart checkbox for "${productTitle}".`);
  }

  if (!(await checkbox.isChecked())) {
    await row.locator(locators.cart.itemCheckboxSelector).click();
  }

  await expect(checkbox).toBeChecked({ timeout: 15_000 });
}

export async function setCartItemQuantity(
  page: Page,
  productTitle: string,
  quantity: number
): Promise<void> {
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error(`Cart quantity must be a positive integer; received ${quantity}.`);
  }

  const row = getCartItemRow(page, productTitle);
  const quantityInput = row.locator(locators.cart.quantityInputSelector);
  const quantityInputCount = await quantityInput.count();
  if (quantityInputCount !== 1) {
    const rowText = (await row.innerText()).replace(/\s+/g, " ").trim();
    throw new Error(
      `Could not identify one quantity field for "${productTitle}"; ` +
        `found ${quantityInputCount}. Cart item: "${rowText}".`
    );
  }

  await quantityInput.fill(String(quantity));
  await quantityInput.press("Enter");
}

export async function getCartSubtotal(page: Page): Promise<number> {
  const subtotalRow = page
    .getByText(new RegExp(locators.cart.subtotalLabelPattern))
    .locator("xpath=..");
  const subtotalPrice = subtotalRow.getByText(
    new RegExp(locators.product.pricePattern)
  );

  if ((await subtotalPrice.count()) !== 1) {
    throw new Error("Could not identify the cart subtotal amount.");
  }

  return parsePriceText(await subtotalPrice.innerText());
}

export async function removeCartItem(
  page: Page,
  productTitle: string
): Promise<void> {
  const row = getCartItemRow(page, productTitle);
  const emptyMessage = page.getByText(locators.cart.emptyMessage, {
    exact: true
  });
  await expect
    .poll(
      async () => (await row.isVisible()) || (await emptyMessage.isVisible()),
      { timeout: 15_000 }
    )
    .toBe(true);

  if ((await row.count()) === 0) {
    if (await emptyMessage.isVisible()) {
      return;
    }

    throw new Error("Could not confirm whether the cart item is present.");
  }

  await selectCartItem(page, productTitle);
  const deleteAction = page.getByText(locators.cart.removeActionText, {
    exact: true
  });
  if ((await deleteAction.count()) !== 1) {
    throw new Error("Could not identify the cart item removal action.");
  }

  await deleteAction.click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", {
      name: locators.cart.removeConfirmationButtonName,
      exact: true
    })
    .click();
  await row.waitFor({ state: "detached", timeout: 15_000 });
}

export async function cleanupCartTestItem(
  page: Page,
  productTitle: string
): Promise<void> {
  await openCart(page);
  await page.reload();
  await removeCartItem(page, productTitle);
}
