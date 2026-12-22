// Feature 3: data-driven login tests - one test is generated per row in loginData.json
import { test, expect } from '../../fixtures/fixtures.js';
import { readJson } from '../../utils/dataReader.js';

const loginCases = readJson('loginData.json');

// These tests must start logged OUT, so ignore the saved session
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Data-driven login (JSON)', { tag: '@regression' }, () => {
  for (const tc of loginCases) {
    test(`login: ${tc.title}`, async ({ loginPage, page }) => {
      await loginPage.open();
      await loginPage.login(tc.username, tc.password);

      if (tc.shouldLogin) {
        await expect(page).toHaveURL(/inventory\.html/);
      } else {
        await expect(loginPage.errorMessage).toHaveText(tc.error);
      }
    });
  }
});
