import type { Page } from "playwright";
import locators from "../locators/locators.json";

export async function searchForProduct(
  page: Page,
  searchTerm: string
): Promise<void> {
  const searchBox = page.getByRole("searchbox", {
    name: locators.search.searchInputName,
    exact: true
  });

  await searchBox.fill(searchTerm);
  await searchBox.press("Enter");
}
