export interface ChatContact {
  id: string;
  full_name: string;
  username: string | null;
  role: 'admin' | 'tutor';
  avatar_url: string | null;
  conversation_id: string | null;
  last_message: {
    id: string;
    content: string;
    attachment_name: string | null;
    sender_id: string;
    created_at: string;
  } | null;
  last_message_at: string | null;
  unread_count: number;
  is_online: boolean;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  attachment_url: string | null;
  attachment_key: string | null;
  attachment_name: string | null;
  attachment_mime: string | null;
  attachment_size: number | null;
  read_at: string | null;
  created_at: string;
}

export interface ChatMessagesResponse {
  conversation_id: string | null;
  items: ChatMessage[];
  total: number;
  page: number;
  page_size: number;
}

export interface ChatAttachmentUpload {
  url: string;
  key: string;
  name: string;
  mime: string;
  size: number;
}

export interface SendChatMessagePayload {
  content?: string;
  attachment_url?: string | null;
  attachment_key?: string | null;
  attachment_name?: string | null;
  attachment_mime?: string | null;
  attachment_size?: number | null;
}
