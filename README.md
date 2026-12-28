# Daraz Playwright Cucumber BDD

A beginner-friendly, function-based BDD test framework for the Daraz Nepal website. Cucumber runs the scenarios; Playwright controls Chromium and provides retrying assertions. Playwright Test is not configured as the test runner.

## Implemented scope

Implemented coverage includes the homepage smoke check, login-form availability, an explicitly opted-in credential login flow, common and uncommon product searches, product title/price/availability checks, search price/brand/category filters plus price sorting, and a cart flow that adds a product, updates quantity, checks subtotal, and removes the test item. Checkout is not implemented.

## Architecture

```mermaid
flowchart LR
  G[features/*.feature] --> C[Cucumber.js]
  C --> S[step-definitions/*.ts]
  S --> P[pages/*.ts]
  S --> A[Playwright expect assertions]
  P --> W[Scenario World]
  W --> H[Cucumber hooks]
  H --> B[support/browser.ts]
  B --> CH[Isolated Chromium context and page]
```

### Project structure

| Path | Purpose |
| --- | --- |
| `features/` | Human-readable Gherkin features and scenarios. |
| `step-definitions/` | Maps reusable Gherkin steps to TypeScript functions. |
| `pages/` | Small, reusable browser interaction functions; no class-based page objects. |
| `locators/locators.json` | Central registry for verified accessible names, text patterns, and cart selectors. |
| `support/browser.ts` | Launches Chromium and creates isolated, clean or storage-state-backed scenario contexts. |
| `support/hooks.ts` | Starts the shared browser once, creates a context/page per scenario, and closes resources. |
| `support/world.ts` | Holds scenario-specific Playwright objects and provides a checked page accessor. |
| `test-data/` | Reusable test expectations/data used by step definitions. |
| `scripts/` | Developer utilities, including manual session-state setup. |
| `.auth/` | Local-only authentication state; its session JSON is ignored by Git. |
| `.env.example` | Documents the environment variables; copy it to `.env` for local use. |
| `cucumber.cjs` | Cucumber paths, TypeScript loader, terminal formatter, and sequential execution settings. |
| `tsconfig.json` | Strict TypeScript compiler settings and the source files to check. |
| `package.json` | Pinned dependencies and common test, setup, and validation commands. |

## Technology

- Node.js and npm
- TypeScript with strict type checking
- Cucumber.js and Gherkin
- Playwright with Chromium only
- Playwright's retrying `expect` assertions, used from Cucumber step definitions
- dotenv for local environment configuration

## Install

Use a supported Node.js LTS release. From the project root:

```bash
npm install
npx playwright install chromium
Copy-Item .env.example .env
```

`HEADLESS=false` is the default (headed). Set `HEADLESS=true` in `.env` for headless runs. Do not put credentials in source control.

## Run and verify

```bash
npm run typecheck
npm run cucumber:dry-run
npm run test:smoke
```

`npm run test:login` submits credentials from `.env`, pauses in the terminal so you can complete any Daraz verification manually in the headed browser, then checks that the login form is dismissed. `npm run test:login:form` only checks the visible login form without submitting credentials. `npm run test:search` runs both search examples; `npm run test:negative` runs the uncommon-search example; `npm run test:product` runs the product details scenario; `npm run test:filter` runs the three filter scenarios; `npm run test:sort` runs both price-sort examples; `npm run test:cart` runs the authenticated cart flow.

The common query is tagged `@smoke`; the uncommon query is tagged `@negative`.

The default `npm test` deliberately excludes `@credential-login` scenarios. To explicitly enable a password sign-in attempt, set `ALLOW_CREDENTIAL_LOGIN=true` in your ignored local `.env`, provide `DARAZ_EMAIL` and `DARAZ_PASSWORD`, then run `npm run test:login`. The credential scenario is not part of smoke tests.

## Authentication

Daraz may require additional verification. Do not automate Google sign-in, CAPTCHA, OTP, or security challenges. If you need a session for a later authenticated scenario:

1. Copy `.env.example` to `.env` and set `BASE_URL`.
2. Run `npm run auth:setup`.
3. Complete sign-in and any verification yourself in Chromium. The script pauses with Playwright Inspector open; resume it there when finished.
4. The script writes `.auth/daraz.json`; the file is ignored by Git.
5. Add `@authenticated` only to scenarios that need this saved session. Other scenarios use a fresh, unauthenticated context.

The setup utility is a standalone Playwright script, not a Playwright Test test: `page.pause()` opens the Inspector, and resuming continues to save the storage state. It does not use or submit `DARAZ_EMAIL` or `DARAZ_PASSWORD`. The separate `@credential-login` scenario is disabled unless `ALLOW_CREDENTIAL_LOGIN=true`; after you opt in, it submits the credentials when you explicitly run `npm run test:login`. That scenario requires headed Chromium and an interactive VS Code terminal, then waits for you to complete any verification and press Enter. It fails clearly if either credential is missing. Only use credentials for an account you are authorized to access. OTP, CAPTCHA, Google sign-in, and other verification remain manual and are not bypassed.

## Current scenarios

- `features/homepage.feature` checks that the homepage opens and its title contains “Daraz.”
- `features/login.feature` has a form-only scenario and a separate credential sign-in scenario. The latter clicks the observed Login link, waits for the login form, fills the phone/email and password fields, submits, then pauses for manual verification. It expects the login button to disappear after you continue.
- `features/search.feature` is a Scenario Outline with Examples for a common product keyword and an uncommon term. Both examples check that Daraz displays the searched term and an item-count summary.
- `features/product-details.feature` opens an observed headphone listing and checks its title, displayed price format, and enabled Add to Cart button without adding the item to the cart.
- `features/filters.feature` checks a price range, an observed brand, and an observed category. `features/sorting.feature` checks ascending and descending displayed price order.
- `features/cart.feature` verifies adding the observed in-stock headphone variant, updating its quantity and subtotal, and removing the test item. It requires an empty cart and a valid saved session.

The login accessible names were observed on Daraz Nepal’s live login form before adding them to the central locator file. Site content, labels, availability, and bot protections may change, so these checks are not a guarantee of ongoing site behavior.

Daraz returned an item-count summary even for the uncommon query inspected during development, rather than a zero-results message. The uncommon-query scenario therefore verifies the search response and displayed count; it does not claim Daraz has no matching or suggested results.

The inspected product page did not expose a product-description section in its accessible content, so description validation is deferred until a reliable section can be verified. Product price and availability can change as Daraz updates listings.

The authenticated cart scenario in `features/cart.feature` requires a valid `.auth/daraz.json` session and an initially empty cart. It opens an observed Green headphone variant (the search result can point to a variant with only one unit), checks the displayed stock limit, removes the test item after the scenario (including on failure), verifies quantity and subtotal, and never proceeds to checkout. Do not run it against a cart containing items you need to keep.

## Reporting, artifacts, and current limitations

Cucumber writes progress to the terminal only. Screenshots, traces, and video are not enabled. The credential sign-in postcondition (the login form being dismissed) has not been verified with an authenticated account; a failed login, CAPTCHA, OTP, or site change may leave the form open and fail the scenario. Invalid-credential and empty-field behavior and checkout are not implemented. Live website automation can be affected by connectivity, regional content, and Daraz's policies. No accounts, orders, or payments are created.
