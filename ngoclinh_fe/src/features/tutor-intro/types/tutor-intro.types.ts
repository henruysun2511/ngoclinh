import type { TutorLandingConfig } from '@/constants/tutor-info.constant';

export interface TutorIntroOwnerSummary {
  full_name: string;
  avatar_url: string | null;
  phone: string | null;
  contact_email: string | null;
}

export interface TutorIntroAdminData {
  id: string | null;
  slug: string;
  is_published: boolean;
  landing_config: Partial<TutorLandingConfig> | Record<string, unknown>;
  view_count: number;
  row_version: number;
  updated_at: string | null;
  tutor: TutorIntroOwnerSummary;
}

export interface TutorIntroPublicData {
  slug: string;
  landing_config: Partial<TutorLandingConfig> | Record<string, unknown>;
  tutor: {
    full_name: string;
    avatar_url: string | null;
    phone: string | null;
    contact_email: string | null;
  };
  updated_at: string | null;
}

export interface SaveTutorIntroInput {
  slug: string;
  is_published: boolean;
  landing_config: TutorLandingConfig;
  row_version: number;
}

export interface CheckSlugResult {
  slug: string;
  available: boolean;
  reason?: string;
}
