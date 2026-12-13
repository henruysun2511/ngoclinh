import { AppConfig } from '../../config/app.config';

/** Shared policy for CORS and browser requests using authentication cookies. */
export function isAllowedOrigin(origin: string): boolean {
  if (
    AppConfig.IS_DEV &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return true;
  }

  return [
    ...AppConfig.CORS_ORIGINS,
    new URL(AppConfig.FRONTEND_URL).origin,
  ].includes(origin);
}
