import { test, expect } from '../../fixtures/fixtures.js';
import { users } from '../../test-data/users.js';
import { messages } from '../../test-data/testData.js';

// Login tests must start logged OUT, so ignore the saved session
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('valid user can log in @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('empty username shows error @sanity', async ({ loginPage }) => {
    await loginPage.login('', users.standard.password);
    await expect(loginPage.errorMessage).toHaveText(messages.usernameRequired);
  });

  test('empty password shows error', async ({ loginPage }) => {
    await loginPage.login(users.standard.username, '');
    await expect(loginPage.errorMessage).toHaveText(messages.passwordRequired);
  });

  test('wrong credentials show error @sanity', async ({ loginPage }) => {
    await loginPage.login(users.invalid.username, users.invalid.password);
    await expect(loginPage.errorMessage).toHaveText(messages.invalidLogin);
  });

  test('locked out user cannot log in', async ({ loginPage }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);
    await expect(loginPage.errorMessage).toHaveText(messages.lockedOut);
  });

  test('user can log out @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.logout();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).toHaveURL(/saucedemo\.com\/?$/);
  });

  test('inventory page needs login', async ({ inventoryPage, loginPage }) => {
    await inventoryPage.open();
    await expect(loginPage.errorMessage).toContainText("You can only access '/inventory.html' when you are logged in");
  });
});
