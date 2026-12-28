import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  setDefaultTimeout
} from "@cucumber/cucumber";
import { closeBrowser, createScenarioContext, launchBrowser } from "./browser";
import { cleanupCartTestItem } from "../pages/cart";
import { productTestData } from "../test-data/testData";
import { CustomWorld } from "./world";

setDefaultTimeout(30_000);

BeforeAll(async function () {
  await launchBrowser();
});

Before(async function (this: CustomWorld, { pickle }) {
  const authenticated = pickle.tags.some((tag) => tag.name === "@authenticated");
  this.context = await createScenarioContext(authenticated);
  this.page = await this.context.newPage();
});

After(async function (this: CustomWorld) {
  try {
    if (this.cartTestItemAdded && this.page) {
      await cleanupCartTestItem(this.getPage(), productTestData.headphoneTitle);
    }
  } finally {
    await this.context?.close();
    this.page = undefined;
    this.context = undefined;
  }
});

AfterAll(async function () {
  await closeBrowser();
});
