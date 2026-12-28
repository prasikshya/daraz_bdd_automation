import { expect } from "@playwright/test";
import { Given, Then } from "@cucumber/cucumber";
import { openHomepage } from "../pages/homepage";
import { homepageTestData } from "../test-data/testData";
import { CustomWorld } from "../support/world";

Given("I open Daraz Nepal's homepage", async function (this: CustomWorld) {
  const baseUrl = process.env.BASE_URL;
  if (!baseUrl) {
    throw new Error("BASE_URL is missing. Copy .env.example to .env and configure it.");
  }

  await openHomepage(this.getPage(), baseUrl);
});

Then("the page title identifies Daraz", async function (this: CustomWorld) {
  await expect(this.getPage()).toHaveTitle(homepageTestData.titlePattern);
});
