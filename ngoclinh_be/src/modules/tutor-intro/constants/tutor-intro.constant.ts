export const TUTOR_INTRO_THEMES = [
  'pastel_pink',
  'mint_notebook',
  'warm_cream',
  'lavender_study',
] as const;

export type TutorIntroTheme = (typeof TUTOR_INTRO_THEMES)[number];

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const RESERVED_SLUGS = new Set([
  'admin',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'dashboard',
  'pinboard',
  'profile',
  'settings',
  'students',
  'schedule',
  'sessions',
  'tuition',
  'payments',
  'notifications',
  'reports',
  'tasks',
  'chat',
  'intro-page',
  'tutor',
  'tutors',
  'api',
  'dev',
]);
