export type TutorContactStatus = 'NEW' | 'CONTACTED' | 'ARCHIVED';

export interface TutorContactItem {
  id: string;
  tutor_user_id: string | null;
  slug: string | null;
  sender_name: string;
  contact_info: string;
  subject: string;
  target: string;
  note: string;
  status: TutorContactStatus;
  tutor_note: string;
  row_version: number;
  created_at: string;
  updated_at: string;
}

export interface TutorContactListResponse {
  items: TutorContactItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
  new_count: number;
}

export interface SubmitPublicContactInput {
  slug?: string;
  sender_name: string;
  contact_info: string;
  subject?: string;
  target?: string;
  note?: string;
}
