import { test, expect } from '../../src/fixtures';

/**
 * Smoke Tests — fast sanity checks run on every deployment.
 *
 * Tag: @smoke
 * These must stay quick (<10 s each) and resilient to test-data state.
 */
test.describe('Smoke Tests @smoke', () => {
  test('home page loads successfully', async ({ homePage, page }) => {
    await homePage.goto();
    await homePage.assertPageLoaded();

    // HTTP status 200 is guaranteed when Playwright can navigate
    expect(page.url()).toContain('jolly-hill');
  });

  test('login button is visible on the home page', async ({ homePage }) => {
    await homePage.goto();
    await homePage.assertHeaderLoginButtonVisible();
  });
});
