// Feature 1: log in ONCE before all tests and save the session (cookies + localStorage).
// Every project that lists "setup" in its dependencies starts already logged in.
import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage.js';
import { users } from '../../test-data/users.js';

const AUTH_FILE = '.auth/standard-user.json';

setup('log in as standard_user and save session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.loginAs(users.standard);
  await expect(page).toHaveURL(/inventory\.html/);
  await page.context().storageState({ path: AUTH_FILE });
});
