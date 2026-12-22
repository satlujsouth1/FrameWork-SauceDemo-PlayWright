// Custom fixtures: every test can ask for page objects directly,
// e.g. test('...', async ({ loginPage, inventoryPage }) => { ... })
import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { InventoryPage } from '../pages/InventoryPage.js';
import { ProductPage } from '../pages/ProductPage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';
import { users } from '../test-data/users.js';

export const test = base.extend({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  productPage: async ({ page }, use) => {
    await use(new ProductPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },

  // Ask for "loggedIn" in a test to start on the inventory page as standard_user.
  // The session saved by tests/setup/auth.setup.js is reused, so no login form is needed.
  // If that session is missing or expired (saucedemo sessions last ~10 minutes), it logs in again.
  loggedIn: async ({ loginPage, inventoryPage, page }, use) => {
    await inventoryPage.open();
    if (!page.url().includes('inventory.html')) {
      await loginPage.loginAs(users.standard);
    }
    await expect(page).toHaveURL(/inventory\.html/);
    await use(true);
  },
});

export { expect };
