import type { LoginTestCase, TestUser } from '../types';
import { ENV } from './env';

/**
 * testData.ts — Centralised test data & data factories.
 *
 * Keep all hard-coded values here so tests stay readable and
 * changes require editing only one file.
 */

// ── Users ─────────────────────────────────────────────────────────────────

export const TEST_USERS: Record<string, TestUser> = {
  standard: {
    role: 'user',
    email: ENV.TEST_EMAIL || 'testuser@example.com',
    password: ENV.TEST_PASSWORD || 'TestPassword123!',
    displayName: 'Test User',
  },
  admin: {
    role: 'admin',
    email: ENV.ADMIN_EMAIL || 'admin@example.com',
    password: ENV.ADMIN_PASSWORD || 'AdminPassword123!',
    displayName: 'Admin User',
  },
};

// ── Login test-case matrix ─────────────────────────────────────────────────

export const LOGIN_TEST_CASES: LoginTestCase[] = [
  {
    description: 'Valid credentials',
    email: TEST_USERS.standard.email,
    password: TEST_USERS.standard.password,
    expectedOutcome: 'success',
  },
  {
    description: 'Invalid password',
    email: TEST_USERS.standard.email,
    password: 'WrongPassword!',
    expectedOutcome: 'failure',
    expectedErrorMessage: 'Invalid',
  },
  {
    description: 'Non-existent email',
    email: 'no-such-user@example.com',
    password: 'AnyPassword123!',
    expectedOutcome: 'failure',
    expectedErrorMessage: 'Invalid',
  },
  {
    description: 'Empty email',
    email: '',
    password: TEST_USERS.standard.password,
    expectedOutcome: 'failure',
  },
  {
    description: 'Empty password',
    email: TEST_USERS.standard.email,
    password: '',
    expectedOutcome: 'failure',
  },
  {
    description: 'Malformed email',
    email: 'not-an-email',
    password: TEST_USERS.standard.password,
    expectedOutcome: 'failure',
  },
];
