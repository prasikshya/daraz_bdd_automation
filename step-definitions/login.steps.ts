import { expect } from "@playwright/test";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { Given, Then, When } from "@cucumber/cucumber";
import locators from "../locators/locators.json";
import {
  openPasswordLoginForm,
  submitPasswordCredentials
} from "../pages/login";
import { CustomWorld } from "../support/world";

Given(
  "I open Daraz Nepal's password login form",
  async function (this: CustomWorld) {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error("BASE_URL is missing. Copy .env.example to .env and configure it.");
    }

    await openPasswordLoginForm(this.getPage(), baseUrl);
  }
);

When(
  "I submit my configured credentials and complete any verification manually",
  { timeout: -1 },
  async function (this: CustomWorld) {
    if (process.env.ALLOW_CREDENTIAL_LOGIN !== "true") {
      throw new Error(
        'Credential sign-in is disabled by default. Set ALLOW_CREDENTIAL_LOGIN=true in .env and run "npm run test:login" to opt in.'
      );
    }

    if (process.env.HEADLESS === "true") {
      throw new Error(
        "Manual verification requires a visible browser. Set HEADLESS=false in .env."
      );
    }
    if (!stdin.isTTY || !stdout.isTTY) {
      throw new Error(
        "Manual verification requires an interactive terminal. Run this scenario from the VS Code terminal."
      );
    }

    const phoneOrEmail = process.env.DARAZ_EMAIL;
    const password = process.env.DARAZ_PASSWORD;
    if (!phoneOrEmail?.trim() || !password?.trim()) {
      throw new Error(
        "DARAZ_EMAIL and DARAZ_PASSWORD must both be set in your local .env file to run the credential sign-in scenario."
      );
    }

    await submitPasswordCredentials(
      this.getPage(),
      phoneOrEmail.trim(),
      password
    );

    const prompt = createInterface({ input: stdin, output: stdout });
    try {
      await prompt.question(
        "Complete any Daraz verification manually in Chromium. After the login result is visible, press Enter here to continue: "
      );
    } finally {
      prompt.close();
    }
  }
);

Then("the phone or email field is available", async function (this: CustomWorld) {
  await expect(
    this
      .getPage()
      .getByRole("textbox", {
        name: locators.authentication.phoneOrEmailFieldName,
        exact: true
      })
  ).toBeVisible();
});

Then("the password field is available", async function (this: CustomWorld) {
  await expect(
    this
      .getPage()
      .getByRole("textbox", {
        name: locators.authentication.passwordFieldName,
        exact: true
      })
  ).toBeVisible();
});

Then("the password entry is masked", async function (this: CustomWorld) {
  await expect(
    this
      .getPage()
      .getByRole("textbox", {
        name: locators.authentication.passwordFieldName,
        exact: true
      })
  ).toHaveAttribute("type", "password");
});

Then("the login button is available", async function (this: CustomWorld) {
  await expect(
    this
      .getPage()
      .getByRole("button", {
        name: locators.authentication.submitButtonName,
        exact: true
      })
  ).toBeVisible();
});

Then(
  "the password login form is dismissed",
  async function (this: CustomWorld) {
    await expect(
      this
        .getPage()
        .getByRole("button", {
          name: locators.authentication.submitButtonName,
          exact: true
        })
    ).not.toBeVisible();
  }
);
