import {
  IWorldOptions,
  World,
  setWorldConstructor
} from "@cucumber/cucumber";
import type { BrowserContext, Page } from "playwright";

export class CustomWorld extends World {
  context: BrowserContext | undefined;
  page: Page | undefined;
  cartTestItemAdded = false;
  cartTestInitialSubtotal: number | undefined;
  cartTestQuantity: number | undefined;
  cartTestVariantName: string | undefined;

  constructor(options: IWorldOptions) {
    super(options);
  }

  getPage(): Page {
    if (!this.page) {
      throw new Error("The scenario page is not initialized. Check the Cucumber hooks.");
    }

    return this.page;
  }
}

setWorldConstructor(CustomWorld);
