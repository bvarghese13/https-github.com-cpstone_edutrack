/**
 * env.ts — Type-safe environment variable access.
 *
 * Throws at test startup if a required variable is missing,
 * rather than producing cryptic failures deep in a test run.
 */

/**
 * Read a required environment variable.
 * @throws {Error} when the variable is missing or empty.
 */
export function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(
      `Missing required environment variable: "${key}". ` +
        'Copy .env.example to .env and fill in all values.',
    );
  }
  return value;
}

/**
 * Read an optional environment variable with a fallback default.
 */
export function getOptionalEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

// ── Typed shortcuts ───────────────────────────────────────────────────────

export const ENV = {
  BASE_URL:        getOptionalEnv('BASE_URL', 'https://jolly-hill-09d560e00.7.azurestaticapps.net'),
  TEST_EMAIL:      getOptionalEnv('TEST_USER_EMAIL', ''),
  TEST_PASSWORD:   getOptionalEnv('TEST_USER_PASSWORD', ''),
  ADMIN_EMAIL:     getOptionalEnv('ADMIN_EMAIL', ''),
  ADMIN_PASSWORD:  getOptionalEnv('ADMIN_PASSWORD', ''),
  IS_CI:           process.env.CI === 'true',
} as const;
