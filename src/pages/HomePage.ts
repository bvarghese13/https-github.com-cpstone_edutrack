import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * HomePage — Page Object for the application's root/landing page.
 *
 * Extend this class as more sections / components are added to the page.
 */
export class HomePage extends BasePage {
  // ── Selectors ─────────────────────────────────────────────────────────────

  readonly headerLoginButton: Locator;
  readonly heroSection: Locator;
  readonly userMenu: Locator;

  // ── Constructor ───────────────────────────────────────────────────────────

  constructor(page: Page) {
    super(page);

    this.headerLoginButton = page.getByTestId('header-login-button');
    this.heroSection       = page.getByTestId('hero-section');
    this.userMenu          = page.getByTestId('user-menu');
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  async goto(): Promise<void> {
    await this.navigate('/');
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  async assertPageLoaded(): Promise<void> {
    await this.waitForPageLoad();
    await this.assertUrlContains('jolly-hill');
  }

  async assertHeaderLoginButtonVisible(): Promise<void> {
    await this.assertVisible(this.headerLoginButton);
  }

  async assertUserMenuVisible(): Promise<void> {
    await this.assertVisible(this.userMenu);
  }
}
