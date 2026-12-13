export type BroadcastTone = 'fun' | 'formal';
export type BroadcastKind = 'info' | 'cheer' | 'warning';
export type BroadcastBlockingMode = 'BLOCKING' | 'DISMISSIBLE';
export type BroadcastTargetScope = 'ALL_TUTORS' | 'SELECTED';
export type BroadcastDisplayStyle = 'POPUP' | 'MINI_MARQUEE';
export type BroadcastMotionDirection =
  | 'LEFT_TO_RIGHT'
  | 'RIGHT_TO_LEFT'
  | 'TOP_TO_BOTTOM'
  | 'BOTTOM_TO_TOP';

export interface BroadcastTutorOption {
  id: string;
  full_name: string;
  username: string | null;
  email: string;
  avatar_url: string | null;
}

export interface BroadcastRecipientItem {
  user_id: string;
  full_name: string;
  acknowledged_at: string | null;
}

export interface AdminBroadcast {
  id: string;
  created_by: string;
  tone: BroadcastTone;
  kind: BroadcastKind;
  blocking_mode: BroadcastBlockingMode;
  target_scope: BroadcastTargetScope;
  display_style?: BroadcastDisplayStyle;
  motion_direction?: BroadcastMotionDirection;
  sender_name: string;
  sender_role: string;
  sender_avatar_url?: string | null;
  title: string;
  message: string;
  signature: string | null;
  image_url: string | null;
  image_key: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  recipient_count?: number;
  acknowledged_count?: number;
  recipients?: BroadcastRecipientItem[];
}

export interface CreateBroadcastInput {
  tone: BroadcastTone;
  kind: BroadcastKind;
  blocking_mode: BroadcastBlockingMode;
  target_scope: BroadcastTargetScope;
  display_style?: BroadcastDisplayStyle;
  motion_direction?: BroadcastMotionDirection;
  recipient_ids?: string[];
  sender_name: string;
  sender_role?: string;
  sender_avatar_url?: string | null;
  title: string;
  message: string;
  signature?: string | null;
  image_url?: string | null;
  image_key?: string | null;
}
