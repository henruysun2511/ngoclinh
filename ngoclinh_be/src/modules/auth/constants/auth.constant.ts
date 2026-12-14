export const AUTH_ERROR_CODE = {
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  INVALID_SESSION: 'INVALID_SESSION',
  ACCOUNT_LOCKED: 'ACCOUNT_LOCKED',
  INVALID_CURRENT_PASSWORD: 'INVALID_CURRENT_PASSWORD',
  PASSWORD_CONFIRMATION_MISMATCH: 'PASSWORD_CONFIRMATION_MISMATCH',
  INVALID_RESET_TOKEN: 'INVALID_RESET_TOKEN',
  RATE_LIMITED: 'AUTH_RATE_LIMITED',
  INVALID_ORIGIN: 'INVALID_ORIGIN',
} as const;

export const REFRESH_COOKIE = 'ngoclinh_refresh';
export const AUTH_COOKIE_PATH = '/api/v1/auth';
export const JWT_ISSUER = 'ngoclinh';
export const JWT_AUDIENCE = 'ngoclinh-api';
export const PASSWORD_HASH_ROUNDS = 12;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_BYTES = 72;

export const AUTH_RATE_LIMIT = {
  LOGIN_IP: { scope: 'login-ip', limit: 30, seconds: 900 },
  LOGIN_EMAIL: { scope: 'login-email', limit: 10, seconds: 900 },
  REFRESH_IP: { scope: 'refresh-ip', limit: 60, seconds: 60 },
  CHANGE_USER: { scope: 'change-user', limit: 5, seconds: 900 },
  FORGOT_IP: { scope: 'forgot-ip', limit: 10, seconds: 900 },
  FORGOT_EMAIL: { scope: 'forgot-email', limit: 1, seconds: 60 },
  RESET_IP: { scope: 'reset-ip', limit: 10, seconds: 900 },
} as const;

export interface RateLimitPolicy {
  scope: string;
  limit: number;
  seconds: number;
}
