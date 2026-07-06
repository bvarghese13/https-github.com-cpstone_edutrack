// ── Auth ──────────────────────────────────────────────────────────────────

export interface UserCredentials {
  email: string;
  password: string;
}

export interface TestUser extends UserCredentials {
  role: 'user' | 'admin' | 'guest';
  displayName?: string;
}

// ── API response shapes ────────────────────────────────────────────────────

export interface ApiError {
  statusCode: number;
  message: string;
}

// ── Test data ─────────────────────────────────────────────────────────────

export interface LoginTestCase {
  description: string;
  email: string;
  password: string;
  expectedOutcome: 'success' | 'failure';
  expectedErrorMessage?: string;
}
