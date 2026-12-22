// Visual regression tests. Run only via the "visual" project:
//   npm run test:visual:update   (first time: creates baseline images)
//   npm run test:visual          (compares against baselines)
import { test, expect } from '../../fixtures/fixtures.js';
import { users } from '../../test-data/users.js';
import { products, customer } from '../../test-data/testData.js';

const SHOT = { fullPage: true, animations: 'disabled', maxDiffPixelRatio: 0.01 };

test.describe('Visual - Login page', () => {
  test.use({ storageState: { cookies: [], origins: [] } }); // start logged out

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('login page', async ({ page }) => {
    await expect(page).toHaveScreenshot('login-page.png', SHOT);
  });

  test('login error - empty fields', async ({ loginPage, page }) => {
    await loginPage.loginButton.click();
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(page).toHaveScreenshot('login-error-empty.png', SHOT);
  });

  test('login error - locked out user', async ({ loginPage, page }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(page).toHaveScreenshot('login-error-locked.png', SHOT);
  });

  test('login box only', async ({ loginPage }) => {
    await expect(loginPage.loginBox).toHaveScreenshot('login-box.png', { animations: 'disabled' });
  });
});

test.describe('Visual - Logged in pages', () => {
  test.beforeEach(async ({ loggedIn }) => {});

  test('inventory page', async ({ inventoryPage, page }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    await expect(page).toHaveScreenshot('inventory-page.png', SHOT);
  });

  test('inventory sorted low to high', async ({ inventoryPage, page }) => {
    await inventoryPage.sortBy('lohi');
    await expect(page).toHaveScreenshot('inventory-sorted-lohi.png', SHOT);
  });

  test('side menu open', async ({ inventoryPage, page }) => {
    await inventoryPage.openMenu();
    await expect(page).toHaveScreenshot('side-menu-open.png', SHOT);
  });

  test('product detail page', async ({ inventoryPage, page }) => {
    await inventoryPage.openProduct(products.backpack.name);
    await expect(page).toHaveScreenshot('product-detail-backpack.png', SHOT);
  });

  test('cart page', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);
    await expect(page).toHaveScreenshot('cart-page.png', SHOT);
  });

  test('checkout overview and complete', async ({ inventoryPage, cartPage, checkoutPage, page }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.openCart();
    await cartPage.checkout();
    await checkoutPage.fillInformation(customer);
    await expect(page).toHaveScreenshot('checkout-overview.png', SHOT);

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toBeVisible();
    await expect(page).toHaveScreenshot('checkout-complete.png', SHOT);
  });
});

test.describe('Visual - Mobile view', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('login page on mobile', async ({ loginPage, page, context }) => {
    await context.clearCookies(); // show the login page, not the saved session
    await loginPage.open();
    await expect(page).toHaveScreenshot('mobile-login-page.png', SHOT);
  });

  test('inventory page on mobile', async ({ loggedIn, inventoryPage, page }) => {
    await expect(inventoryPage.items.first()).toBeVisible();
    // Full-page capture keeps growing on mobile, so capture only the visible screen
    await expect(page).toHaveScreenshot('mobile-inventory-page.png', { ...SHOT, fullPage: false });
  });
});
