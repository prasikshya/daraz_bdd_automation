import type { Page } from "playwright";

export async function openHomepage(page: Page, baseUrl: string): Promise<void> {
  await page.goto(baseUrl);
}
