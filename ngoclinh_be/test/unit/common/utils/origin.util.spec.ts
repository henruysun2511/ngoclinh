import { isAllowedOrigin } from '@/common/utils/origin.util';

describe('Shared browser Origin policy', () => {
  const previous = { ...process.env };
  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    process.env.CORS_ORIGINS = 'https://admin.example.com';
    process.env.FRONTEND_URL = 'https://app.example.com';
  });
  afterEach(() => {
    process.env = { ...previous };
  });

  it('allows the configured frontend and additional CORS origins', () => {
    expect(isAllowedOrigin('https://app.example.com')).toBe(true);
    expect(isAllowedOrigin('https://admin.example.com')).toBe(true);
    expect(isAllowedOrigin('https://app.example.com.attacker.example')).toBe(
      false,
    );
  });

  it('allows alternate local frontend ports in development consistently', () => {
    process.env.NODE_ENV = 'development';
    expect(isAllowedOrigin('http://localhost:5173')).toBe(true);
    expect(isAllowedOrigin('http://127.0.0.1:5173')).toBe(true);
    expect(isAllowedOrigin('http://localhost.attacker.example:5173')).toBe(
      false,
    );
  });

  it('does not allow arbitrary local origins in production', () => {
    process.env.NODE_ENV = 'production';
    expect(isAllowedOrigin('http://localhost:5173')).toBe(false);
  });
});
