import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import "dotenv/config";
import { chromium } from "playwright";

async function saveManualAuthenticationState(): Promise<void> {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    throw new Error("BASE_URL is missing. Copy .env.example to .env and configure it.");
  }

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    await page.goto(baseUrl);
    console.log(
      "Log in manually in Chromium and complete any verification there. Resume the script from Playwright Inspector when finished."
    );
    await page.pause();

    const authDirectory = resolve(process.cwd(), ".auth");
    await mkdir(authDirectory, { recursive: true });
    await context.storageState({ path: resolve(authDirectory, "daraz.json") });
    console.log("Authentication state saved to .auth/daraz.json (excluded from Git).");
  } finally {
    await context.close();
    await browser.close();
  }
}

void saveManualAuthenticationState();
