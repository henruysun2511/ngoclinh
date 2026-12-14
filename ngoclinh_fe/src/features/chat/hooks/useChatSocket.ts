'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io, type Socket } from 'socket.io-client';
import { env } from '@/config/env';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { chatKeys } from '../queries/useChatQuery';
import type {
  ChatContact,
  ChatMessage,
  ChatMessagesResponse,
} from '../types/chat.types';

interface UseChatSocketOptions {
  currentUserId?: string;
  activePeerId?: string | null;
  enabled?: boolean;
}

export function useChatSocket({
  currentUserId,
  activePeerId,
  enabled = true,
}: UseChatSocketOptions) {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const socketRef = useRef<Socket | null>(null);
  const activePeerRef = useRef<string | null>(activePeerId ?? null);
  const [typingPeers, setTypingPeers] = useState<Record<string, boolean>>({});
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    activePeerRef.current = activePeerId ?? null;
  }, [activePeerId]);

  useEffect(() => {
    if (!enabled || !accessToken || !currentUserId) return;

    const origin = new URL(env.API_URL).origin;
    const socket = io(`${origin}/chat`, {
      auth: { token: accessToken },
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on(
      'presence:update',
      (payload: { user_id: string; is_online: boolean }) => {
        queryClient.setQueryData<ChatContact[]>(chatKeys.contacts(), (prev) =>
          prev?.map((c) =>
            c.id === payload.user_id
              ? { ...c, is_online: payload.is_online }
              : c,
          ),
        );
      },
    );

    socket.on(
      'chat:typing',
      (payload: { from_user_id: string; is_typing: boolean }) => {
        setTypingPeers((prev) => ({
          ...prev,
          [payload.from_user_id]: payload.is_typing,
        }));
      },
    );

    socket.on(
      'chat:message',
      (payload: {
        conversation_id: string;
        peer_id: string;
        message: ChatMessage;
      }) => {
        const msg = payload.message;
        const otherId =
          msg.sender_id === currentUserId ? payload.peer_id : msg.sender_id;

        queryClient.setQueriesData<ChatMessagesResponse>(
          { queryKey: [...chatKeys.all, 'messages', otherId] },
          (prev) => {
            if (!prev) return prev;
            if (prev.items.some((m) => m.id === msg.id)) return prev;
            return {
              ...prev,
              conversation_id: payload.conversation_id,
              items: [...prev.items, msg],
              total: prev.total + 1,
            };
          },
        );

        void queryClient.invalidateQueries({ queryKey: chatKeys.contacts() });
        void queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount() });

        if (
          msg.sender_id !== currentUserId &&
          activePeerRef.current === msg.sender_id
        ) {
          socket.emit('chat:read', { peer_id: msg.sender_id });
        }
      },
    );

    socket.on(
      'chat:read_receipt',
      (payload: {
        conversation_id: string | null;
        reader_id: string;
        peer_id: string;
        read_at: string | null;
      }) => {
        if (!payload.read_at) return;
        const otherId =
          payload.reader_id === currentUserId
            ? payload.peer_id
            : payload.reader_id;

        queryClient.setQueriesData<ChatMessagesResponse>(
          { queryKey: [...chatKeys.all, 'messages', otherId] },
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              items: prev.items.map((m) =>
                m.sender_id === currentUserId && !m.read_at
                  ? { ...m, read_at: payload.read_at }
                  : m,
              ),
            };
          },
        );

        void queryClient.invalidateQueries({ queryKey: chatKeys.contacts() });
        void queryClient.invalidateQueries({ queryKey: chatKeys.unreadCount() });
      },
    );

    socket.on('broadcast:new', () => {
      void queryClient.invalidateQueries({ queryKey: ['broadcasts', 'active'] });
    });

    socket.on('broadcast:updated', () => {
      void queryClient.invalidateQueries({ queryKey: ['broadcasts', 'active'] });
    });

    socket.on('account:locked', (payload?: { message?: string }) => {
      useAuthStore
        .getState()
        .setAccountLocked(true, payload?.message ?? null);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [accessToken, currentUserId, enabled, queryClient]);

  const emitTyping = useCallback((peerId: string, isTyping: boolean) => {
    socketRef.current?.emit('chat:typing', {
      peer_id: peerId,
      is_typing: isTyping,
    });
  }, []);

  const emitMarkRead = useCallback((peerId: string) => {
    socketRef.current?.emit('chat:read', { peer_id: peerId });
  }, []);

  return {
    connected,
    typingPeers,
    emitTyping,
    emitMarkRead,
  };
}
