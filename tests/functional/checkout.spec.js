import { test, expect } from '../../fixtures/fixtures.js';
import { products, customer, messages } from '../../test-data/testData.js';

test.describe('Checkout', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loggedIn, inventoryPage, cartPage }) => {
    await inventoryPage.addToCart(products.backpack.name);
    await inventoryPage.addToCart(products.bikeLight.name);
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  test('complete order end to end @smoke', async ({ checkoutPage, page }) => {
    await checkoutPage.fillInformation(customer);
    await expect(page).toHaveURL(/checkout-step-two\.html/);

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText(messages.orderComplete);
    await expect(checkoutPage.cartBadge).toHaveCount(0);
  });

  test('item total, tax and total are correct @sanity', async ({ checkoutPage }) => {
    await checkoutPage.fillInformation(customer);

    const expectedSubtotal = products.backpack.price + products.bikeLight.price; // 39.98
    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();

    expect(subtotal).toBeCloseTo(expectedSubtotal, 2);
    expect(total).toBeCloseTo(subtotal + tax, 2);
  });

  // Data-driven: one test per missing field
  const missingFieldCases = [
    { name: 'first name', data: { ...customer, firstName: '' }, error: messages.firstNameRequired },
    { name: 'last name', data: { ...customer, lastName: '' }, error: messages.lastNameRequired },
    { name: 'postal code', data: { ...customer, postalCode: '' }, error: messages.postalCodeRequired },
  ];

  for (const tc of missingFieldCases) {
    test(`missing ${tc.name} shows error`, async ({ checkoutPage }) => {
      await checkoutPage.fillInformation(tc.data);
      await expect(checkoutPage.errorMessage).toHaveText(tc.error);
    });
  }

  test('cancel on overview goes back to products', async ({ checkoutPage, page }) => {
    await checkoutPage.fillInformation(customer);
    await checkoutPage.cancelButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
  });
});
