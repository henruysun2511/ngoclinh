import { AppConfig } from '../../config/app.config';

function normalizeOriginEntry(entry: string): string {
  const trimmed = entry.trim().replace(/\/+$/, '');
  if (!trimmed || trimmed === '*' || trimmed.includes('*')) return trimmed;
  try {
    return new URL(trimmed).origin;
  } catch {
    return trimmed;
  }
}

function matchesWildcardOrigin(pattern: string, origin: string): boolean {
  if (!pattern.includes('*')) return pattern === origin;
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '[^/]+');
  return new RegExp(`^${escaped}$`, 'i').test(origin);
}

/** Shared policy for CORS and browser requests using authentication cookies. */
export function isAllowedOrigin(origin: string): boolean {
  if (
    AppConfig.IS_DEV &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return true;
  }

  const normalizedOrigin = normalizeOriginEntry(origin);
  const allowed = [
    ...AppConfig.CORS_ORIGINS,
    ...AppConfig.FRONTEND_URL.split(','),
    'https://sogiasu-henna.vercel.app',
  ]
    .map(normalizeOriginEntry)
    .filter(Boolean);

  return allowed.some(
    (entry) => entry === '*' || matchesWildcardOrigin(entry, normalizedOrigin),
  );
}
