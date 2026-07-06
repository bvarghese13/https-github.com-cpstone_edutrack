# Playwright TypeScript Automation Framework

A production-ready end-to-end test automation framework using **Playwright** and **TypeScript**, built around the **Page Object Model (POM)** pattern and Playwright best practices.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture & Folder Structure](#2-architecture--folder-structure)
3. [Design Principles & Best Practices](#3-design-principles--best-practices)
4. [Prerequisites](#4-prerequisites)
5. [Installation & Setup](#5-installation--setup)
6. [Configuration](#6-configuration)
7. [Writing Tests — Step by Step](#7-writing-tests--step-by-step)
8. [Page Object Model Deep Dive](#8-page-object-model-deep-dive)
9. [Custom Fixtures](#9-custom-fixtures)
10. [Test Data Management](#10-test-data-management)
11. [Running Tests](#11-running-tests)
12. [CI/CD Integration](#12-cicd-integration)
13. [Reports & Artifacts](#13-reports--artifacts)
14. [Troubleshooting](#14-troubleshooting)
15. [Extending the Framework](#15-extending-the-framework)

---

## 1. Project Overview

| Attribute | Value |
|---|---|
| Framework | [Playwright](https://playwright.dev/) v1.44+ |
| Language | TypeScript 5 (strict mode) |
| Pattern | Page Object Model (POM) |
| Test runner | Playwright Test (built-in) |
| Linter | ESLint + `@typescript-eslint` |
| CI | GitHub Actions |
| Browsers | Chromium, Firefox, WebKit, Mobile Chrome, Mobile Safari |

**Target application:** `https://jolly-hill-09d560e00.7.azurestaticapps.net`

---

## 2. Architecture & Folder Structure

```
playwright-pom/
│
├── playwright.config.ts          # Global Playwright configuration
├── tsconfig.json                 # TypeScript compiler options
├── .eslintrc.js                  # Linting rules
├── .env                          # Local secrets (git-ignored)
├── .env.example                  # Template — commit this, not .env
│
├── src/
│   ├── pages/                    # Page Object classes
│   │   ├── BasePage.ts           # Abstract base with shared helpers
│   │   ├── LoginPage.ts          # Auth flow page object
│   │   ├── HomePage.ts           # Home / landing page object
│   │   └── index.ts              # Barrel export
│   │
│   ├── components/               # Re-usable component objects (Header, Modal…)
│   │
│   ├── fixtures/
│   │   └── index.ts              # Custom test fixtures (inject page objects)
│   │
│   ├── utils/
│   │   ├── env.ts                # Type-safe env variable access
│   │   └── testData.ts           # Centralised test data & factories
│   │
│   └── types/
│       └── index.ts              # Shared TypeScript interfaces
│
├── tests/
│   ├── auth/
│   │   └── login.spec.ts         # Login test suite
│   └── smoke/
│       └── smoke.spec.ts         # Smoke / sanity checks
│
├── test-results/                 # Raw output (git-ignored)
├── playwright-report/            # HTML report (git-ignored)
│
└── .github/
    └── workflows/
        └── playwright.yml        # GitHub Actions CI pipeline
```

---

## 3. Design Principles & Best Practices

### 3.1 Page Object Model (POM)

Each page (or significant section of the UI) has **one dedicated class**. Tests never contain raw selectors or direct `page.*` calls — they call named methods on page objects instead.

```
Test ──calls──▶ Page Object ──wraps──▶ Playwright API ──drives──▶ Browser
```

Benefits:
- Selector changes require editing **one class**, not every test that uses that element.
- Tests read like prose — `loginPage.login(email, password)` vs `page.getByTestId(…).fill(…)`.
- Assertions live next to the selectors they assert on.

### 3.2 Selector Priority

Selectors are chosen in this priority order (most resilient → most brittle):

| Priority | Strategy | Example |
|---|---|---|
| 1 ✅ | `data-testid` attribute | `getByTestId('auth-email-input')` |
| 2 ✅ | Semantic roles / ARIA | `getByRole('button', { name: 'Login' })` |
| 3 ✅ | Visible text | `getByText('Sign in')` |
| 4 ⚠️ | CSS class / ID | `locator('.login-btn')` |
| 5 ❌ | XPath | Avoid unless unavoidable |

### 3.3 Single Responsibility

- **Page Objects** only contain selectors and actions (no assertions about other pages).
- **Test files** only contain test logic (`test`, `expect`) — no `new Page(page)` calls.
- **Fixtures** wire everything together transparently.

### 3.4 Environment-based Configuration

- All secrets live in `.env` (locally) or GitHub Secrets (CI).
- `src/utils/env.ts` provides typed accessors that throw at startup if a required variable is absent — fast feedback rather than a mid-test `undefined` crash.

### 3.5 Parallelism & Isolation

- Every test gets a **fresh browser context** (Playwright's default).
- Tests are independent — no shared mutable state between them.
- `fullyParallel: true` runs all tests concurrently for fast feedback.

---

## 4. Prerequisites

| Tool | Minimum version | Check |
|---|---|---|
| Node.js | 18 LTS | `node -v` |
| npm | 9 | `npm -v` |
| Git | any | `git --version` |

---

## 5. Installation & Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd playwright-pom

# 2. Install Node dependencies
npm install

# 3. Install Playwright browser binaries
npx playwright install --with-deps

# 4. Configure environment variables
cp .env.example .env
# Open .env and fill in BASE_URL, TEST_USER_EMAIL, TEST_USER_PASSWORD
```

---

## 6. Configuration

### `playwright.config.ts` — key settings

| Setting | Value | Purpose |
|---|---|---|
| `testDir` | `./tests` | Root folder Playwright scans for specs |
| `timeout` | 30 000 ms | Max duration for a single test |
| `retries` | 2 on CI, 0 locally | Retry flaky tests only on CI |
| `fullyParallel` | `true` | Run all tests in parallel |
| `baseURL` | from `BASE_URL` env | Allows `page.goto('/')` shorthand |
| `trace` | `on-first-retry` | Capture trace on first failure |
| `screenshot` | `only-on-failure` | Screenshot on failure |
| `video` | `retain-on-failure` | Video on failure |

### Browser matrix

The `projects` array in `playwright.config.ts` targets five configurations:

- **chromium** — Desktop Chrome
- **firefox** — Desktop Firefox
- **webkit** — Desktop Safari
- **mobile-chrome** — Pixel 5
- **mobile-safari** — iPhone 12

Run a single browser with `--project=chromium`.

---

## 7. Writing Tests — Step by Step

### Step 1 — Identify the page under test

Look at the URL and decide which Page Object class represents it. If none exists yet, create one (see [Step 5](#step-5--create-a-page-object)).

### Step 2 — Create the spec file

Place it in `tests/<feature>/<name>.spec.ts`.

```ts
// tests/auth/login.spec.ts
import { test, expect } from '../../src/fixtures';
```

Always import `test` and `expect` from **your fixtures** (`src/fixtures`), not directly from `@playwright/test`. This gives you the pre-built page-object fixtures.

### Step 3 — Group tests with `describe`

```ts
test.describe('Login Feature', () => {
  test('happy path @smoke', async ({ loginPage }) => { ... });
});
```

Use `@smoke`, `@regression`, or `@critical` tags in the test title to filter runs.

### Step 4 — Write a test using the Arrange–Act–Assert pattern

```ts
test('should login successfully', async ({ loginPage }) => {
  // Arrange
  const email    = 'user@example.com';
  const password = 'Password123!';

  // Act
  await loginPage.goto();
  await loginPage.openLoginForm();
  await loginPage.fillCredentials(email, password);
  await loginPage.submitLogin();

  // Assert
  await loginPage.assertLoginSuccess();
});
```

### Step 5 — Create a Page Object (when needed)

```ts
// src/pages/DashboardPage.ts
import { type Page, type Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class DashboardPage extends BasePage {
  readonly welcomeBanner: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeBanner = page.getByTestId('dashboard-welcome');
  }

  async assertWelcomeBannerVisible(): Promise<void> {
    await this.assertVisible(this.welcomeBanner);
  }
}
```

Then register it in `src/fixtures/index.ts`:

```ts
dashboardPage: async ({ page }, use) => {
  await use(new DashboardPage(page));
},
```

---

## 8. Page Object Model Deep Dive

### `BasePage.ts`

Abstract class every Page Object extends. Provides:

| Method | Description |
|---|---|
| `navigate(path)` | Goto a path, waits for `networkidle` |
| `waitForElement(locator)` | Waits for visibility |
| `assertVisible(locator)` | Playwright `expect(l).toBeVisible()` |
| `assertHidden(locator)` | Playwright `expect(l).toBeHidden()` |
| `assertText(locator, text)` | Exact text match |
| `assertTextContains(locator, sub)` | Substring match |
| `waitForPageLoad()` | DOM content loaded |
| `waitForNetworkIdle()` | All XHR/fetch settled |
| `takeScreenshot(name)` | Full-page PNG |
| `scrollToTop() / scrollToBottom()` | Page scroll helpers |

### `LoginPage.ts`

| Locator | `data-testid` |
|---|---|
| `headerLoginButton` | `header-login-button` |
| `emailInput` | `auth-email-input` |
| `passwordInput` | `auth-password-input` |
| `submitButton` | `auth-submit-label` |
| `errorMessage` | `auth-error-message` |
| `userMenu` | `user-menu` |

| Method | Description |
|---|---|
| `goto()` | Navigate to home page |
| `openLoginForm()` | Click header button, wait for email field |
| `fillCredentials(email, password)` | Fill both fields |
| `submitLogin()` | Click submit, wait for network |
| `login(email, password)` | Convenience: goto → open → fill → submit |
| `assertLoginFormVisible()` | All three form fields visible |
| `assertLoginSuccess()` | User menu visible |
| `assertLoginError(msg?)` | Error banner visible, optional text |
| `assertLoggedOut()` | Header login button still visible |

---

## 9. Custom Fixtures

`src/fixtures/index.ts` extends Playwright's base `test` object:

```ts
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  homePage:  async ({ page }, use) => { await use(new HomePage(page));  },
});
```

Tests destructure the page objects they need:

```ts
// Only inject what you use:
test('...', async ({ loginPage }) => { ... });
test('...', async ({ loginPage, homePage }) => { ... });
```

Playwright creates a fresh context + page per test automatically.

---

## 10. Test Data Management

All test data lives in `src/utils/testData.ts`.

### Static users

```ts
TEST_USERS.standard  // { role: 'user', email, password }
TEST_USERS.admin     // { role: 'admin', email, password }
```

### Data-driven login matrix

`LOGIN_TEST_CASES` is an array of `LoginTestCase` objects. The spec iterates over them:

```ts
for (const tc of LOGIN_TEST_CASES) {
  test(`data-driven — ${tc.description}`, async ({ loginPage }) => {
    // ...
  });
}
```

This produces individual Playwright tests for each row — visible separately in the HTML report.

---

## 11. Running Tests

```bash
# Run all tests (all browsers in parallel)
npm test

# Run in headed mode (watch the browser)
npm run test:headed

# Interactive UI mode (timeline, traces, live re-run)
npm run test:ui

# Debug a single failing test step-by-step
npm run test:debug

# Smoke tests only
npm run test:smoke

# Auth suite only
npm run test:auth

# Single browser
npx playwright test --project=chromium

# Single spec file
npx playwright test tests/auth/login.spec.ts

# Grep by tag
npx playwright test --grep @smoke

# Open the HTML report after a run
npm run test:report
```

---

## 12. CI/CD Integration

### GitHub Actions (`.github/workflows/playwright.yml`)

The pipeline:

1. Triggers on push / PR to `main` or `develop`, plus manual dispatch.
2. Runs a matrix across **chromium, firefox, webkit** in parallel.
3. Installs dependencies and browser binaries.
4. Passes secrets from **GitHub Secrets** as environment variables.
5. Uploads the HTML report and raw test results as artifacts (retained 30 days).

### Setting up GitHub Secrets

In your repository → **Settings → Secrets and variables → Actions**, add:

| Secret name | Value |
|---|---|
| `BASE_URL` | `https://jolly-hill-09d560e00.7.azurestaticapps.net` |
| `TEST_USER_EMAIL` | valid test account email |
| `TEST_USER_PASSWORD` | valid test account password |
| `ADMIN_EMAIL` | admin account email |
| `ADMIN_PASSWORD` | admin account password |

---

## 13. Reports & Artifacts

After a test run, three outputs are available:

| Output | Location | Command to open |
|---|---|---|
| HTML report | `playwright-report/` | `npm run test:report` |
| JSON results | `test-results/results.json` | inspect with any JSON viewer |
| Traces | `test-results/` | `npx playwright show-trace <file>` |
| Screenshots | `test-results/` | open directly |
| Videos | `test-results/` | open directly |

Traces are captured automatically on the **first retry** of a failed test. Open them with:

```bash
npx playwright show-trace test-results/<test-name>/trace.zip
```

The trace viewer shows a full timeline, DOM snapshots, network log, and console output — invaluable for diagnosing flaky tests.

---

## 14. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `Missing required environment variable` | `.env` not created | `cp .env.example .env` and fill in values |
| `browserType.launch: Executable doesn't exist` | Browsers not installed | `npx playwright install --with-deps` |
| `Timeout exceeded` waiting for element | Selector changed or page slow | Update `data-testid`; increase `actionTimeout` |
| Tests pass locally, fail on CI | Environment differences | Check secrets; add `--retries=1` on CI |
| `expect(locator).toBeVisible()` flaky | Race between navigation and assertion | Add `await page.waitForLoadState('networkidle')` before assertion |
| TypeScript path aliases not resolving | `tsconfig.json` paths not configured | Ensure `baseUrl` and `paths` match directory structure |

---

## 15. Extending the Framework

### Add a new page

1. Create `src/pages/MyNewPage.ts` extending `BasePage`.
2. Export it from `src/pages/index.ts`.
3. Register a fixture in `src/fixtures/index.ts`.
4. Write tests in `tests/<feature>/myNewPage.spec.ts`.

### Add a new browser configuration

Add a project entry to `playwright.config.ts`:

```ts
{
  name: 'edge',
  use: { ...devices['Desktop Edge'], channel: 'msedge' },
},
```

### Add global setup (e.g. seed a DB)

Create `src/fixtures/globalSetup.ts` and reference it in `playwright.config.ts`:

```ts
globalSetup: require.resolve('./src/fixtures/globalSetup'),
```

### Save authenticated state (skip login for most tests)

Use Playwright's storage state feature:

```ts
// In globalSetup, save auth cookies/localStorage after login:
await page.context().storageState({ path: '.auth/user.json' });

// In playwright.config.ts projects that need auth:
storageState: '.auth/user.json',
```

This lets you log in once and reuse the session across hundreds of tests, keeping the suite fast.

---

*Generated with Playwright best practices. Keep this document up to date as the framework evolves.*
