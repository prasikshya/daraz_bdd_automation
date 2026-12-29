import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import type { Browser, BrowserContext } from "playwright";
import { chromium } from "playwright";

let browser: Browser | undefined;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function validateStorageState(storageStatePath: string): Promise<void> {
  let contents: string;
  try {
    contents = await readFile(storageStatePath, "utf8");
  } catch (error) {
    throw new Error(
      `Could not read ${storageStatePath}. Run "npm run auth:setup" to save a new authentication session.`,
      { cause: error }
    );
  }

  let state: unknown;
  try {
    state = JSON.parse(contents);
  } catch (error) {
    throw new Error(
      `The saved authentication state at ${storageStatePath} is not valid JSON. Run "npm run auth:setup" to replace it.`,
      { cause: error }
    );
  }

  if (
    !isRecord(state) ||
    !Array.isArray(state.cookies) ||
    !Array.isArray(state.origins)
  ) {
    throw new Error(
      `The saved authentication state at ${storageStatePath} has an invalid format. Run "npm run auth:setup" to replace it.`
    );
  }

  const now = Date.now() / 1000;
  const hasUsableCookie = state.cookies.some(
    (cookie) =>
      isRecord(cookie) &&
      typeof cookie.expires === "number" &&
      (cookie.expires === -1 || cookie.expires > now)
  );
  const hasLocalStorage = state.origins.some(
    (origin) =>
      isRecord(origin) &&
      Array.isArray(origin.localStorage) &&
      origin.localStorage.length > 0
  );

  if (!hasUsableCookie && !hasLocalStorage) {
    throw new Error(
      `The saved authentication state at ${storageStatePath} has expired or contains no usable session data. Run "npm run auth:setup" to sign in again.`
    );
  }
}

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

  await validateStorageState(storageStatePath);

  try {
    return await browser.newContext({ storageState: storageStatePath });
  } catch (error) {
    throw new Error(
      `Could not load the saved authentication state at ${storageStatePath}. It may be invalid or expired; run "npm run auth:setup" to sign in again.`,
      { cause: error }
    );
  }
}

export async function closeBrowser(): Promise<void> {
  if (!browser) {
    return;
  }

  await browser.close();
  browser = undefined;
}
