# SauceDemo Playwright Framework

Test automation framework for https://www.saucedemo.com using **Playwright + JavaScript** and the **Page Object Model (POM)**.

## Features

| # | Feature | Where |
|---|---|---|
| 1 | **Log in once, reuse the session:** a setup step logs in before all tests and saves the session; tests start already logged in, so they run faster | `tests/setup/auth.setup.js`, `playwright.config.js` |
| 2 | **Multiple environments:** URL and credentials come from `.env` files, switched with `TEST_ENV` | `env/.env.prod`, `env/.env.qa` |
| 3 | **Data-driven testing:** tests are generated from JSON and CSV files | `test-data/*.json`, `test-data/*.csv`, `utils/dataReader.js`, `tests/data-driven/` |
| 4 | **Accessibility testing:** axe-core checks pages against WCAG 2.1 A/AA | `tests/accessibility/a11y.spec.js` |
| 5 | **CI pipeline:** GitHub Actions runs the tests on every push and saves the HTML report | `.github/workflows/playwright.yml` |

Also included: Page Object Model, custom fixtures, functional tests, visual regression tests, HTML report, and a screenshot, video and trace for every failure.

## Folder structure

```
saucedemo-playwright-framework/
├── .github/workflows/
│   └── playwright.yml        # CI pipeline (GitHub Actions)
├── env/
│   ├── .env.prod             # default environment
│   └── .env.qa
├── pages/                    # Page Objects: locators + actions for each page
│   ├── BasePage.js           #   header, cart icon, side menu, logout (shared)
│   ├── LoginPage.js
│   ├── InventoryPage.js
│   ├── ProductPage.js
│   ├── CartPage.js
│   └── CheckoutPage.js
├── fixtures/
│   └── fixtures.js           # page objects + "loggedIn" fixture
├── utils/
│   └── dataReader.js         # readJson() / readCsv()
├── test-data/
│   ├── users.js              # demo user accounts
│   ├── testData.js           # products, customer, expected messages
│   ├── loginData.json        # data-driven login cases
│   ├── cartData.json         # data-driven cart total cases
│   └── checkoutData.csv      # data-driven checkout form cases
├── tests/
│   ├── setup/                # logs in once, saves .auth/standard-user.json
│   ├── functional/           # login, inventory, cart, checkout
│   ├── data-driven/          # tests generated from JSON / CSV
│   ├── accessibility/        # axe-core WCAG checks
│   └── visual/               # screenshot comparison
├── playwright.config.js      # environments, browsers, projects, reports
└── package.json              # npm scripts
```

## Setup (one time)

```
npm install
npx playwright install
```

## Run tests

| Command | What it does |
|---|---|
| `npm test` | Run everything |
| `npm run test:functional` | Functional, data-driven and accessibility tests in Chrome and Firefox |
| `npm run test:chromium` | The same tests, Chrome only |
| `npm run test:smoke` | Smoke suite: tests tagged `@smoke` (Chrome) |
| `npm run test:sanity` | Sanity suite: `@smoke` + `@sanity` tests (Chrome) |
| `npm run test:regression` | Regression suite: all `@regression` tests (Chrome + Firefox) |
| `npm run test:data` | Data-driven tests only |
| `npm run test:a11y` | Accessibility tests only |
| `npm run test:qa` | Run against the QA environment (`env/.env.qa`) |
| `npm run test:prod` | Run against prod (`env/.env.prod`) |
| `npm run test:visual:update` | Create / refresh visual baseline images |
| `npm run test:visual` | Compare screens against baseline images |
| `npm run test:headed` | Run with the browser visible |
| `npm run test:debug` | Step through tests in the Playwright Inspector |
| `npm run report` | Open the HTML report |

Run `npm run test:visual:update` once before the first `npm test`.

## Test suites (tags)

| Tag | Meaning | Where it's set |
|---|---|---|
| `@smoke` | Few critical checks: the app is up and the main flow works | in the test title, e.g. `test('valid user can log in @smoke', ...)` |
| `@sanity` | Quick check of key features after a fix or small change | in the test title |
| `@regression` | Full suite: every functional and data-driven test | on the describe block: `test.describe('Cart', { tag: '@regression' }, ...)` |

A test can have more than one tag. To tag a new test, add the tag to its title or its describe block.

## Feature notes

**1. Log in once.** The `setup` project runs first and saves cookies and localStorage to `.auth/standard-user.json` (git-ignored). Tests that must start logged out (login tests, login screenshots) use:
```js
test.use({ storageState: { cookies: [], origins: [] } });
```

**2. Environments.** Add a new one by creating `env/.env.<name>` and running `cross-env TEST_ENV=<name> playwright test`. Keep real passwords out of Git: in real projects, add `env/` to `.gitignore` and store secrets in GitHub Secrets for CI.

**3. Data-driven.** Add a row to a JSON or CSV file and a new test appears automatically, no code change needed.

**4. Accessibility.** Each test attaches the full axe result to the HTML report. It fails on *critical* or *serious* issues. If the site has issues your team accepts for now, add their rule ids (e.g. `'color-contrast'`) to `ACCEPTED_ISSUES` in `a11y.spec.js`.

**5. CI.** Push the project to GitHub and the workflow runs automatically (or use **Actions → Playwright Tests → Run workflow**). Download the report from the run's **Artifacts** section. Visual tests are skipped in CI because Windows baseline images don't match Linux screenshots.

## Reports and evidence

- **HTML report:** `playwright-report/index.html` (open with `npm run report`)
- **On failure:** screenshot, video and trace are saved in `test-results/`
- **Visual baselines:** `tests/visual/visual.spec.js-snapshots/`

## How a test looks

```js
import { test, expect } from '../../fixtures/fixtures.js';

test('added products appear in cart', async ({ loggedIn, inventoryPage, cartPage }) => {
  await inventoryPage.addToCart('Sauce Labs Backpack');
  await inventoryPage.openCart();
  await expect(cartPage.cartItems).toHaveCount(1);
});
```

## Adding a new page

1. Create `pages/NewPage.js` extending `BasePage`.
2. Add it as a fixture in `fixtures/fixtures.js`.
3. Use it in tests: `async ({ newPage }) => { ... }`.
