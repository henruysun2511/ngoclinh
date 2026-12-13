import { apiClient } from '@/lib/api-client';
import type {
  ChatAttachmentUpload,
  ChatContact,
  ChatMessagesResponse,
  SendChatMessagePayload,
} from '../types/chat.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const chatService = {
  async listContacts(signal?: AbortSignal): Promise<ChatContact[]> {
    const res = await apiClient.get<ApiEnvelope<ChatContact[]>>(
      '/chat/contacts',
      { signal },
    );
    return res.data.data;
  },

  async getUnreadCount(signal?: AbortSignal): Promise<{ unread_count: number }> {
    const res = await apiClient.get<ApiEnvelope<{ unread_count: number }>>(
      '/chat/unread-count',
      { signal },
    );
    return res.data.data;
  },

  async listMessages(
    peerId: string,
    params?: { q?: string; page?: number; page_size?: number },
    signal?: AbortSignal,
  ): Promise<ChatMessagesResponse> {
    const res = await apiClient.get<ApiEnvelope<ChatMessagesResponse>>(
      `/chat/conversations/${peerId}/messages`,
      { params, signal },
    );
    return res.data.data;
  },

  async sendMessage(
    peerId: string,
    payload: SendChatMessagePayload,
  ): Promise<{
    conversation_id: string;
    peer_id: string;
    message: ChatMessage;
  }> {
    const res = await apiClient.post<
      ApiEnvelope<{
        conversation_id: string;
        peer_id: string;
        message: ChatMessage;
      }>
    >(`/chat/conversations/${peerId}/messages`, payload);
    return res.data.data;
  },

  async markRead(peerId: string): Promise<{
    conversation_id: string | null;
    read_at: string | null;
    updated_count: number;
  }> {
    const res = await apiClient.patch<
      ApiEnvelope<{
        conversation_id: string | null;
        read_at: string | null;
        updated_count: number;
      }>
    >(`/chat/conversations/${peerId}/read`);
    return res.data.data;
  },

  async uploadAttachment(file: File): Promise<ChatAttachmentUpload> {
    const form = new FormData();
    form.append('file', file);
    const res = await apiClient.post<ApiEnvelope<ChatAttachmentUpload>>(
      '/chat/attachments',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data.data;
  },

  async deleteAttachment(key: string): Promise<void> {
    await apiClient.delete('/chat/attachments', { params: { key } });
  },
};

type ChatMessage = import('../types/chat.types').ChatMessage;
