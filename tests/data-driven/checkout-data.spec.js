// Feature 3: data-driven checkout tests from CSV and JSON files
import { test, expect } from '../../fixtures/fixtures.js';
import { readCsv, readJson } from '../../utils/dataReader.js';

const checkoutRows = readCsv('checkoutData.csv');
const cartCases = readJson('cartData.json');

test.describe('Data-driven checkout form (CSV)', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loggedIn, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  for (const row of checkoutRows) {
    const label = row.expectedError || 'all fields filled';
    test(`checkout form: ${label}`, async ({ checkoutPage, page }) => {
      await checkoutPage.fillInformation(row);
      if (row.expectedError) {
        await expect(checkoutPage.errorMessage).toHaveText(row.expectedError);
      } else {
        await expect(page).toHaveURL(/checkout-step-two\.html/);
      }
    });
  }
});

test.describe('Data-driven cart totals (JSON)', { tag: '@regression' }, () => {
  for (const tc of cartCases) {
    test(`subtotal: ${tc.title}`, async ({ loggedIn, inventoryPage, cartPage, checkoutPage }) => {
      for (const product of tc.products) {
        await inventoryPage.addToCart(product);
      }
      await expect(inventoryPage.cartBadge).toHaveText(String(tc.products.length));

      await inventoryPage.openCart();
      await cartPage.checkout();
      await checkoutPage.fillInformation({ firstName: 'Test', lastName: 'User', postalCode: '140603' });

      expect(await checkoutPage.getSubtotal()).toBeCloseTo(tc.expectedSubtotal, 2);
    });
  }
});
