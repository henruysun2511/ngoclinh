'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { chatService } from '../services/chat.service';
import type { SendChatMessagePayload } from '../types/chat.types';

export const chatKeys = {
  all: ['chat'] as const,
  contacts: () => [...chatKeys.all, 'contacts'] as const,
  unreadCount: () => [...chatKeys.all, 'unread-count'] as const,
  messages: (peerId: string, q?: string) =>
    [...chatKeys.all, 'messages', peerId, q ?? ''] as const,
};

export function useChatContactsQuery(enabled = true) {
  return useQuery({
    queryKey: chatKeys.contacts(),
    queryFn: ({ signal }) => chatService.listContacts(signal),
    enabled,
  });
}

export function useChatUnreadCountQuery(enabled = true) {
  return useQuery({
    queryKey: chatKeys.unreadCount(),
    queryFn: ({ signal }) => chatService.getUnreadCount(signal),
    enabled,
    refetchInterval: 60_000,
  });
}

export function useChatMessagesQuery(
  peerId: string | null,
  q?: string,
  enabled = true,
) {
  return useQuery({
    queryKey: chatKeys.messages(peerId ?? '', q),
    queryFn: ({ signal }) =>
      chatService.listMessages(peerId!, { q: q || undefined, page: 1, page_size: 100 }, signal),
    enabled: Boolean(peerId) && enabled,
  });
}

export function useSendChatMessageMutation(peerId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SendChatMessagePayload) =>
      chatService.sendMessage(peerId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatKeys.contacts() });
      void queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount() });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể gửi tin nhắn.'));
    },
  });
}

export function useMarkChatReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (peerId: string) => chatService.markRead(peerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: chatKeys.contacts() });
      void queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount() });
    },
  });
}

export function useUploadChatAttachmentMutation() {
  return useMutation({
    mutationFn: (file: File) => chatService.uploadAttachment(file),
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể tải ảnh đính kèm.'));
    },
  });
}

export function useDeleteChatAttachmentMutation() {
  return useMutation({
    mutationFn: (key: string) => chatService.deleteAttachment(key),
  });
}
