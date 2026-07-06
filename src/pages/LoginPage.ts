import { type Page, type Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * LoginPage — Page Object for the authentication flow.
 *
 * Selector strategy: data-testid attributes are preferred because they are
 * decoupled from styling and copy changes, making tests resilient to UI churn.
 *
 * Flow:
 *   1. Click the header "Login" button  → modal / login form opens
 *   2. Fill e-mail + password
 *   3. Click submit
 *   4. Optionally assert post-login state
 */
export class LoginPage extends BasePage {
  // ── Selectors ─────────────────────────────────────────────────────────────

  /** CTA in the site header that opens the login form/modal */
  readonly headerLoginButton: Locator;

  /** E-mail input inside the auth form */
  readonly emailInput: Locator;

  /** Password input inside the auth form */
  readonly passwordInput: Locator;

  /** Submit / sign-in button */
  readonly submitButton: Locator;

  /** Error banner shown on bad credentials */
  readonly errorMessage: Locator;

  /** Header logout button shown after login */
  readonly logoutButton: Locator;

  /** Sidebar logout button shown on admin/dashboard pages */
  readonly sidebarLogoutButton: Locator;

  // ── Constructor ───────────────────────────────────────────────────────────

  constructor(page: Page) {
    super(page);

    this.headerLoginButton = page.getByTestId('header-login-button');
    this.emailInput        = page.getByTestId('auth-email-input');
    this.passwordInput     = page.getByTestId('auth-password-input');
    this.submitButton      = page.getByTestId('auth-submit-label');
    this.errorMessage      = page.getByText(/login failed|invalid email or password/i).first();
    this.logoutButton      = page.getByTestId('header-logout-button');
    this.sidebarLogoutButton = page.getByTestId('sidebar-logout-button');
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  /**
   * Navigate to the home page (baseURL is resolved by Playwright config).
   */
  async goto(): Promise<void> {
    await this.navigate('/');
  }

  /**
   * Click the header login button to reveal the auth form.
   * Waits for the email field to be visible before resolving.
   */
  async openLoginForm(): Promise<void> {
    await this.headerLoginButton.click();
    await this.waitForElement(this.emailInput);
  }

  /**
   * Fill in the credentials — does NOT submit.
   */
  async fillCredentials(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

  /**
   * Click the submit button and wait for navigation / network to settle.
   */
  async submitLogin(): Promise<void> {
    await this.submitButton.click();
    await this.waitForNetworkIdle();
  }

  /**
   * End-to-end convenience method:
   *   open form → fill credentials → submit.
   *
   * @param email    User email
   * @param password User password
   */
  async login(email: string, password: string): Promise<void> {
    await this.goto();
    await this.openLoginForm();
    await this.fillCredentials(email, password);
    await this.submitLogin();
  }

  // ── Assertions ────────────────────────────────────────────────────────────

  /** Assert the login form / modal is open. */
  async assertLoginFormVisible(): Promise<void> {
    await this.assertVisible(this.emailInput);
    await this.assertVisible(this.passwordInput);
    await this.assertVisible(this.submitButton);
  }

  /** Assert the user is authenticated (logout button visible). */
  async assertLoginSuccess(): Promise<void> {
    if (await this.logoutButton.count() > 0) {
      await expect(this.logoutButton).toBeVisible({ timeout: 15_000 });
      return;
    }

    await expect(this.sidebarLogoutButton).toBeVisible({ timeout: 15_000 });
  }

  /** Click the logout button and wait for the page to settle. */
  async logout(): Promise<void> {
    if (await this.logoutButton.count() > 0) {
      await expect(this.logoutButton).toBeVisible();
      await this.logoutButton.click();
    } else if (await this.sidebarLogoutButton.count() > 0) {
      await expect(this.sidebarLogoutButton).toBeVisible();
      await this.sidebarLogoutButton.click();
    } else {
      const altLogout = this.page.getByRole('button', { name: /logout/i }).first();
      await expect(altLogout).toBeVisible();
      await altLogout.click();
    }

    await this.waitForNetworkIdle();
  }

  /** Assert an error message is shown (invalid credentials etc.). */
  async assertLoginError(expectedMessage?: string): Promise<void> {
    await this.assertVisible(this.errorMessage);
    if (expectedMessage) {
      await this.assertTextContains(this.errorMessage, expectedMessage);
    }
  }

  /** Assert the header login button is still visible (user NOT logged in). */
  async assertLoggedOut(): Promise<void> {
    await this.assertVisible(this.headerLoginButton);
    await expect(this.logoutButton).toHaveCount(0);
    await expect(this.sidebarLogoutButton).toHaveCount(0);
  }
}
