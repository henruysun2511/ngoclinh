import type { UserProfile } from '@/features/users/types/user.types';
export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'error';
export interface AuthSession {
  access_token: string;
  expires_in: number;
  token_type: 'Bearer';
  session_expires_at: string;
  user: UserProfile;
}
