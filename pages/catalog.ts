import type { Page } from "playwright";
import locators from "../locators/locators.json";
import { parsePriceText } from "./price";

export async function applyPriceRange(
  page: Page,
  minimum: number,
  maximum: number
): Promise<void> {
  const priceFilter = page
    .getByText(locators.catalog.priceFilterHeading, { exact: true })
    .locator("xpath=..");

  await priceFilter
    .getByPlaceholder(locators.catalog.minimumPricePlaceholder, { exact: true })
    .fill(String(minimum));
  await priceFilter
    .getByPlaceholder(locators.catalog.maximumPricePlaceholder, { exact: true })
    .fill(String(maximum));
  // The apply control has no accessible name, so scope it to this filter group.
  await priceFilter.getByRole("button").click();
}

export async function filterByBrand(page: Page): Promise<void> {
  await page
    .getByRole("checkbox", {
      name: locators.catalog.brandCheckboxName,
      exact: true
    })
    .check();
}

export async function filterByCategory(page: Page): Promise<void> {
  await page
    .getByRole("link", {
      name: locators.catalog.categoryLinkName,
      exact: true
    })
    .click();
}

export async function sortByPrice(
  page: Page,
  direction: "ascending" | "descending"
): Promise<void> {
  const sortGroup = page
    .getByText(locators.catalog.sortLabel, { exact: true })
    .locator("xpath=..");
  const sortLabel =
    direction === "ascending"
      ? locators.catalog.priceLowToHighLabel
      : locators.catalog.priceHighToLowLabel;

  // Daraz's custom sort control opens its options with Enter.
  await sortGroup.getByRole("combobox").press("Enter");
  await page.getByText(sortLabel, { exact: true }).click();
}

export async function getDisplayedProductPrices(page: Page): Promise<number[]> {
  const priceTexts = await page
    .getByText(new RegExp(locators.product.pricePattern))
    .allTextContents();

  return priceTexts.map(parsePriceText);
}
