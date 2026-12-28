import { existsSync } from "node:fs";
import type { Browser, BrowserContext } from "playwright";
import { chromium } from "playwright";

let browser: Browser | undefined;

export async function launchBrowser(): Promise<void> {
  if (browser) {
    throw new Error("The shared Chromium browser is already running.");
  }

  const headlessSetting = process.env.HEADLESS ?? "false";
  if (headlessSetting !== "true" && headlessSetting !== "false") {
    throw new Error('HEADLESS must be either "true" or "false".');
  }

  browser = await chromium.launch({ headless: headlessSetting === "true" });
}

export async function createScenarioContext(
  authenticated: boolean
): Promise<BrowserContext> {
  if (!browser) {
    throw new Error("Chromium has not been started. Check the Cucumber hooks.");
  }

  if (!authenticated) {
    return browser.newContext();
  }

  const storageStatePath = ".auth/daraz.json";
  if (!existsSync(storageStatePath)) {
    throw new Error(
      `Authenticated scenario requested, but ${storageStatePath} is missing. Run "npm run auth:setup" first.`
    );
  }

  return browser.newContext({ storageState: storageStatePath });
}

export async function closeBrowser(): Promise<void> {
  if (!browser) {
    return;
  }

  await browser.close();
  browser = undefined;
}
