import { type Page, type Locator, expect } from '@playwright/test';

/**
 * BasePage — abstract base class for all Page Objects.
 * Provides shared helpers (navigate, waitForLoad, assertUrl, etc.)
 * and enforces a consistent interface across every page.
 */
export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  /**
   * Navigate to a path relative to baseURL.
   * Waits for the network to settle before resolving.
   */
  async navigate(path: string = '/'): Promise<void> {
    await this.page.goto(path, { waitUntil: 'networkidle' });
  }

  /** Return the current page URL. */
  getUrl(): string {
    return this.page.url();
  }

  /** Assert the current URL contains the given substring. */
  async assertUrlContains(substring: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(substring));
  }

  // ── Visibility / State ────────────────────────────────────────────────────

  /** Wait for an element to become visible. */
  async waitForElement(locator: Locator, timeout = 10_000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  /** Assert an element is visible. */
  async assertVisible(locator: Locator): Promise<void> {
    await expect(locator).toBeVisible();
  }

  /** Assert an element is hidden / not in DOM. */
  async assertHidden(locator: Locator): Promise<void> {
    await expect(locator).toBeHidden();
  }

  // ── Text / Value assertions ───────────────────────────────────────────────

  /** Assert exact text content. */
  async assertText(locator: Locator, text: string): Promise<void> {
    await expect(locator).toHaveText(text);
  }

  /** Assert text contains a substring. */
  async assertTextContains(locator: Locator, substring: string): Promise<void> {
    await expect(locator).toContainText(substring);
  }

  // ── Page load ─────────────────────────────────────────────────────────────

  /** Wait until the DOM content loaded event fires. */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /** Wait until all network requests finish. */
  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  // ── Screenshot ────────────────────────────────────────────────────────────

  /** Take a full-page screenshot with a descriptive name. */
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `test-results/${name}.png`, fullPage: true });
  }

  // ── Scroll ────────────────────────────────────────────────────────────────

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
}
