import { validateEnv } from '@/config/validation.schema';

describe('Environment validation', () => {
  const previous = { ...process.env };
  beforeEach(() => {
    Object.assign(process.env, {
      NODE_ENV: 'production',
      DB_NAME: 'unit-test',
      DB_USER: 'unit-test',
      DB_PASS: 'unit-test',
      MAIL_USER: 'unit-test',
      MAIL_PASS: 'unit-test',
      JWT_SECRET: 'unit-test-secret-with-at-least-32-characters',
      FRONTEND_URL: 'https://app.example.com',
    });
  });
  afterEach(() => {
    process.env = { ...previous };
  });

  it('refuses a documented placeholder secret in production', () => {
    process.env.JWT_SECRET = 'ngoclinh-production-secret-key-change-me-32chars';
    expect(() => validateEnv()).toThrow(/JWT_SECRET/);
  });

  it('restricts the frontend URL to HTTP(S)', () => {
    process.env.FRONTEND_URL = 'ftp://app.example.com';
    expect(() => validateEnv()).toThrow(/FRONTEND_URL/);
  });

  it('applies validated defaults', () => {
    delete process.env.AUTH_RESET_EXPIRES;
    validateEnv();
    expect(process.env.AUTH_RESET_EXPIRES).toBe('15m');
  });
});
