import type { Page } from "playwright";
import locators from "../locators/locators.json";

export async function openPasswordLoginForm(
  page: Page,
  baseUrl: string
): Promise<void> {
  await page.goto(baseUrl);
  await page
    .getByRole("link", {
      name: locators.authentication.loginLinkName,
      exact: true
    })
    .click();
  await page
    .getByRole("textbox", {
      name: locators.authentication.phoneOrEmailFieldName,
      exact: true
    })
    .waitFor({ state: "visible" });
}

export async function submitPasswordCredentials(
  page: Page,
  phoneOrEmail: string,
  password: string
): Promise<void> {
  await page
    .getByRole("textbox", {
      name: locators.authentication.phoneOrEmailFieldName,
      exact: true
    })
    .fill(phoneOrEmail);
  await page
    .getByRole("textbox", {
      name: locators.authentication.passwordFieldName,
      exact: true
    })
    .fill(password);
  await page
    .getByRole("button", {
      name: locators.authentication.submitButtonName,
      exact: true
    })
    .click();
}
