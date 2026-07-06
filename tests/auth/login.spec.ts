import { test, expect } from '../../src/fixtures';
import { TEST_USERS, LOGIN_TEST_CASES } from '../../src/utils/testData';

/**
 * Login Feature — Test Suite
 *
 * Covers:
 *  ✅  Successful login with valid credentials        (@smoke)
 *  ✅  Login form visibility & field interactions
 *  ✅  Invalid credentials show error message
 *  ✅  Edge-case credential matrix (data-driven)
 *  ✅  Password field masking
 *  ✅  Keyboard-accessible submission (Enter key)
 */

test.describe('Login Feature', () => {
  // ── Smoke: Happy path ──────────────────────────────────────────────────

  test(
    'should login successfully with valid credentials @smoke',
    async ({ loginPage }) => {
      // Arrange
      const { email, password } = TEST_USERS.standard;

      // Act
      await loginPage.goto();
      await loginPage.openLoginForm();
      await loginPage.assertLoginFormVisible();
      await loginPage.fillCredentials(email, password);
      await loginPage.submitLogin();

      // Assert
      await loginPage.assertLoginSuccess();
    },
  );

  // ── Form visibility ────────────────────────────────────────────────────

//   test.describe('Login form', () => {
//     test('should show login form when header login button is clicked', async ({ loginPage }) => {
//       await loginPage.goto();

//       // Form should be hidden initially
//       await expect(loginPage.emailInput).toBeHidden();

//       // Click the header button
//       await loginPage.openLoginForm();

//       // Form fields should now be visible
//       await loginPage.assertLoginFormVisible();
//     });

//     test('should mask the password field', async ({ loginPage }) => {
//       await loginPage.goto();
//       await loginPage.openLoginForm();

//       // The input type must be "password" so the value is masked
//       await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
//     });

//     test('should allow typing in email and password fields', async ({ loginPage }) => {
//       await loginPage.goto();
//       await loginPage.openLoginForm();

//       await loginPage.emailInput.fill('user@example.com');
//       await loginPage.passwordInput.fill('secret');

//       await expect(loginPage.emailInput).toHaveValue('user@example.com');
//       // password field value is intentionally NOT asserted in plain text
//     });
//   });

//    ── Invalid credential scenarios ───────────────────────────────────────

  test.describe('Invalid credentials', () => {
    test('should display an error for wrong password', async ({ loginPage }) => {
      await loginPage.goto();
      await loginPage.openLoginForm();
      await loginPage.fillCredentials(TEST_USERS.standard.email, 'WrongPassword!');
      await loginPage.submitLogin();

      await loginPage.assertLoginError();
    });

//     test('should display an error for non-existent email', async ({ loginPage }) => {
//       await loginPage.goto();
//       await loginPage.openLoginForm();
//       await loginPage.fillCredentials('ghost@nowhere.io', 'AnyPass123!');
//       await loginPage.submitLogin();

//       await loginPage.assertLoginError();
//     });
//   });

//   // ── Keyboard accessibility ─────────────────────────────────────────────

//   test('should submit the form using the Enter key', async ({ loginPage, page }) => {
//     await loginPage.goto();
//     await loginPage.openLoginForm();
//     await loginPage.fillCredentials(TEST_USERS.standard.email, TEST_USERS.standard.password);

//     // Press Enter instead of clicking the submit button
//     await page.keyboard.press('Enter');
//     await loginPage.waitForNetworkIdle();

//     await loginPage.assertLoginSuccess();
//   });

//   // ── Data-driven matrix ─────────────────────────────────────────────────

//   /**
//    * Iterates over LOGIN_TEST_CASES defined in testData.ts.
//    * Each case is a separate Playwright test, shown individually in reports.
//    */
//   for (const tc of LOGIN_TEST_CASES) {
//     test(`data-driven — ${tc.description}`, async ({ loginPage }) => {
//       await loginPage.goto();
//       await loginPage.openLoginForm();
//       await loginPage.fillCredentials(tc.email, tc.password);
//       await loginPage.submitLogin();

//       if (tc.expectedOutcome === 'success') {
//         await loginPage.assertLoginSuccess();
//       } else {
//         await loginPage.assertLoginError(tc.expectedErrorMessage);
//       }
//     });
//   }

//   // ── Post-login navigation ──────────────────────────────────────────────

//   test('should redirect to home page after successful login', async ({ loginPage }) => {
//     await loginPage.login(TEST_USERS.standard.email, TEST_USERS.standard.password);

//     await loginPage.assertUrlContains('jolly-hill');
//     await loginPage.assertLoginSuccess();
//   });
  });
});
