# Daraz Nepal BDD Automation

Portfolio project for browser-based acceptance testing of [Daraz Nepal](https://www.daraz.com.np/) using Playwright, TypeScript, Cucumber.js, and Gherkin.

## Coverage

- Homepage and product search
- Product details, filters, and price sorting
- Login form checks; optional credential login is disabled by default
- Authenticated cart flow: add an item, update quantity, check subtotal, and remove it

No CAPTCHA, OTP, or Google sign-in automation; no account creation, checkout, or payment.

## Architecture

Function-based page actions, centralized locators, and an isolated browser context for each Cucumber scenario.

```mermaid
flowchart LR
  F[Features] --> S[Step definitions] --> P[Page functions]
  S --> E[Playwright assertions]
  H[Cucumber hooks] --> W[Scenario World]
  H --> B[Chromium and isolated contexts]
  L[locators.json] --> P
```

`features/` contains Gherkin scenarios, `step-definitions/` binds steps, `pages/` holds reusable functions, `support/` manages browser lifecycle and scenario state, and `test-data/` stores shared test values.

## Quick start

```powershell
npm ci
npx playwright install chromium
Copy-Item .env.example .env
npm run typecheck
npm run cucumber:dry-run
npm run test:smoke
```

Chromium runs headed by default. Set `HEADLESS=true` in `.env` for headless runs. Keep `.env` and `.auth/daraz.json` local; only `.env.example` belongs in Git.

## Useful commands

| Command | Purpose |
| --- | --- |
| `npm run test:smoke` | Unauthenticated smoke scenarios, including the login-form check |
| `npm run test:regression` | Scenarios tagged `@regression` |
| `npm run test:search` | Search examples |
| `npm run test:product` | Product details |
| `npm run test:filter` / `npm run test:sort` | Catalog filters and sorting |
| `npm run test:cart` | Authenticated cart scenario |
| `npm run test:login:form` | Login form checks without submitting credentials |
| `npm run auth:setup` | Manually sign in and save local storage state |

The cart scenario requires a valid `.auth/daraz.json` and an empty cart. It removes its test item and never proceeds to checkout. Credential login requires explicitly setting `ALLOW_CREDENTIAL_LOGIN=true`; complete any Daraz verification manually.

## CI

GitHub Actions runs type-checking, a Cucumber dry run, and unauthenticated smoke tests on pushes and pull requests. It does not use credentials or saved sessions; authenticated cart and login scenarios remain local.
