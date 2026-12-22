import { test, expect } from '../../fixtures/fixtures.js';
import { products } from '../../test-data/testData.js';

test.describe('Cart', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loggedIn }) => {});

  test('added products appear in cart @smoke', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.addToCart(products.onesie.name);
    await inventoryPage.openCart();

    await expect(cartPage.cartItems).toHaveCount(2);
    expect(await cartPage.getItemNames()).toEqual([products.backpack.name, products.onesie.name]);
  });

  test('remove product from cart @sanity', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.openCart();
    await cartPage.removeItem(products.backpack.name);

    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.cartBadge).toHaveCount(0);
  });

  test('continue shopping goes back to products', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.openCart();
    await cartPage.continueShoppingButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
  });

  test('cart keeps items after page reload', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.addToCart(products.fleeceJacket.name);
    await page.reload();
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);
  });
});
