// Feature 4: accessibility testing with axe-core (WCAG 2.0 / 2.1, levels A and AA)
// Each test attaches the full axe result to the HTML report.
// It fails on "critical" or "serious" issues, except rule ids listed in ACCEPTED_ISSUES.
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../fixtures/fixtures.js';

// Known issues your team has accepted for now (axe rule ids, e.g. 'color-contrast').
// After the first run, look at the report and add any issues you decide to accept here.
const ACCEPTED_ISSUES = [];

async function checkAccessibility(page, testInfo, pageName) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  await testInfo.attach(`axe-results-${pageName}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const blocking = results.violations.filter(
    (v) => ['critical', 'serious'].includes(v.impact) && !ACCEPTED_ISSUES.includes(v.id),
  );

  // Readable summary in the error message: rule id, impact, how many elements
  const summary = blocking.map((v) => `${v.id} (${v.impact}) - ${v.help} [${v.nodes.length} element(s)]`);
  expect(summary, `Accessibility issues on ${pageName}`).toEqual([]);
}

test.describe('Accessibility - logged out', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login page', async ({ loginPage, page }, testInfo) => {
    await loginPage.open();
    await checkAccessibility(page, testInfo, 'login');
  });
});

test.describe('Accessibility - logged in', () => {
  test.beforeEach(async ({ loggedIn }) => {});

  test('inventory page', async ({ page }, testInfo) => {
    await checkAccessibility(page, testInfo, 'inventory');
  });

  test('cart page', async ({ inventoryPage, page }, testInfo) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await checkAccessibility(page, testInfo, 'cart');
  });

  test('checkout information page', async ({ inventoryPage, cartPage, page }, testInfo) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkAccessibility(page, testInfo, 'checkout-info');
  });
});
