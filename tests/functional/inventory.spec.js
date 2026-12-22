import { test, expect } from '../../fixtures/fixtures.js';
import { products } from '../../test-data/testData.js';

test.describe('Inventory', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loggedIn }) => {});

  test('shows 6 products @smoke', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('sort by name Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.getProductNames();
    expect(names).toEqual([...names].sort().reverse());
  });

  test('sort by price low to high @sanity', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sort by price high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.getProductPrices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('add and remove product updates cart badge @sanity', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.addToCart(products.bikeLight.name);
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.removeFromCart(products.backpack.name);
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });

  test('product detail page shows correct name and price', async ({ inventoryPage, productPage }) => {
    await inventoryPage.openProduct(products.backpack.name);
    await expect(productPage.name).toHaveText(products.backpack.name);
    await expect(productPage.price).toHaveText(`$${products.backpack.price}`);
  });
});
