import { expect } from "@playwright/test";
import type { Page } from "playwright";
import locators from "../locators/locators.json";

export async function openProductFromSearchResults(
  page: Page,
  productTitle: string
): Promise<void> {
  await page
    .getByRole("link", {
      name: productTitle,
      exact: true
    })
    .first()
    .click();
}

export async function openProductVariantWithStock(
  page: Page,
  variantUrl: string,
  productTitle: string,
  expectedColor: string,
  minimumQuantity: number
): Promise<string> {
  if (!Number.isInteger(minimumQuantity) || minimumQuantity < 1) {
    throw new Error(
      `Minimum product quantity must be a positive integer; received ${minimumQuantity}.`
    );
  }

  await page.goto(variantUrl);
  await expect(
    page.getByRole("heading", { name: productTitle, exact: true })
  ).toBeVisible();

  const selectedVariantName = page.locator(
    locators.product.selectedVariantNameSelector
  );
  await expect(selectedVariantName).toHaveText(expectedColor);

  const quantityInput = page.locator(locators.product.quantityInputSelector);
  await expect(quantityInput).toBeVisible();
  const maximumAttribute = await quantityInput.getAttribute("max");
  const maximum = Number(maximumAttribute);
  if (!Number.isFinite(maximum) || maximum < minimumQuantity) {
    throw new Error(
      `The ${expectedColor} variant cannot fulfill ${minimumQuantity} units; ` +
        `its displayed maximum is "${maximumAttribute ?? "unavailable"}".`
    );
  }

  return expectedColor;
}
