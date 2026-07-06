import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';

/**
 * fixtures.ts — Extend Playwright's base `test` with page-object fixtures.
 *
 * Usage in tests:
 *   import { test, expect } from '@fixtures/index';
 *   test('...', async ({ loginPage, homePage }) => { ... });
 *
 * Benefits:
 *   - Automatic instantiation — no `new LoginPage(page)` boilerplate in tests.
 *   - Single import covers both `test` (with fixtures) and `expect`.
 *   - Easy to extend: add a new page object here and it's available everywhere.
 */

type PageFixtures = {
  loginPage: LoginPage;
  homePage: HomePage;
};

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
});

export { expect };
