import type { AuthSession } from '@/features/auth/types/auth.types';
export const tutorProfile: AuthSession['user'] = {
  id: '7ae9239b-a6fa-4a29-b4df-65598afac44a',
  login_email: 'tutor@example.com',
  full_name: 'Ngọc Linh',
  role: 'tutor',
  phone: null,
  contact_email: null,
  row_version: 1,
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};
export const testSession: AuthSession = {
  access_token: 'new-token',
  expires_in: 900,
  token_type: 'Bearer',
  session_expires_at: '2027-01-01T00:00:00Z',
  user: tutorProfile,
};
