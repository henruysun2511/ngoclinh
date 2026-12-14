'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Download,
  FileText,
  Info,
  Paperclip,
  Search,
  Send,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import { useChatSocket } from '../hooks/useChatSocket';
import {
  useChatContactsQuery,
  useChatMessagesQuery,
  useDeleteChatAttachmentMutation,
  useMarkChatReadMutation,
  useSendChatMessageMutation,
  useUploadChatAttachmentMutation,
} from '../queries/useChatQuery';
import { chatService } from '../services/chat.service';
import type { ChatAttachmentUpload, ChatContact } from '../types/chat.types';

import {
  ALLOWED_IMAGE_MIMES,
  MAX_IMAGE_BYTES,
  QUICK_REPLIES,
} from '../constant/chat.constant';
import { getAvatarSrc, getInitials, isImageMime } from '../utils/chat.utils';
import { EmojiPicker } from './emoji-picker';

export function ChatWorkspace() {
  const { data: user } = useProfile();
  const isTutor = user?.role === 'tutor';

  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);
  const [contactSearch, setContactSearch] = useState('');
  const [msgSearchOpen, setMsgSearchOpen] = useState(false);
  const [msgQuery, setMsgQuery] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachmentUpload | null>(
    null,
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingAttachmentKeyRef = useRef<string | null>(null);

  useEffect(() => {
    pendingAttachmentKeyRef.current = attachment?.key ?? null;
  }, [attachment]);

  useEffect(() => {
    return () => {
      const key = pendingAttachmentKeyRef.current;
      if (key) {
        void chatService.deleteAttachment(key).catch(() => {});
      }
    };
  }, []);

  const contactsQuery = useChatContactsQuery(Boolean(user));
  const contacts = useMemo(
    () => contactsQuery.data ?? [],
    [contactsQuery.data],
  );

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLocaleLowerCase('vi');
    if (!q) return contacts;
    return contacts.filter((c) =>
      [c.full_name, c.username ?? '']
        .join(' ')
        .toLocaleLowerCase('vi')
        .includes(q),
    );
  }, [contacts, contactSearch]);

  const effectivePeerId =
    selectedPeerId ?? (contacts.length > 0 ? contacts[0].id : null);

  const activePeer: ChatContact | null = useMemo(
    () => contacts.find((c) => c.id === effectivePeerId) ?? null,
    [contacts, effectivePeerId],
  );

  const messagesQuery = useChatMessagesQuery(
    effectivePeerId,
    msgQuery.trim() || undefined,
    Boolean(effectivePeerId),
  );

  const { typingPeers, emitTyping, emitMarkRead } = useChatSocket({
    currentUserId: user?.id,
    activePeerId: effectivePeerId,
    enabled: Boolean(user),
  });

  const sendMutation = useSendChatMessageMutation(effectivePeerId ?? '');
  const markReadMutation = useMarkChatReadMutation();
  const uploadMutation = useUploadChatAttachmentMutation();
  const deleteAttachmentMutation = useDeleteChatAttachmentMutation();

  const messages = useMemo(
    () => messagesQuery.data?.items ?? [],
    [messagesQuery.data?.items],
  );

  // Mark as read when opening a peer with unread messages
  useEffect(() => {
    if (!effectivePeerId || !activePeer || activePeer.unread_count === 0) {
      return;
    }
    emitMarkRead(effectivePeerId);
    markReadMutation.mutate(effectivePeerId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectivePeerId, activePeer?.unread_count]);

  // Auto-scroll to bottom when messages change (if not searching)
  useEffect(() => {
    if (!msgQuery && logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages.length, effectivePeerId, msgQuery]);

  function handleSelectPeer(peerId: string) {
    setSelectedPeerId(peerId);
    setMsgQuery('');
    setMsgSearchOpen(false);
    setEmojiOpen(false);
  }

  function handleDraftChange(value: string) {
    setDraft(value.slice(0, 1500));
    if (!effectivePeerId) return;
    emitTyping(effectivePeerId, value.trim().length > 0);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (effectivePeerId) emitTyping(effectivePeerId, false);
    }, 1500);
  }

  function insertEmoji(emoji: string) {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? draft.length;
    const end = el?.selectionEnd ?? draft.length;
    const next = draft.slice(0, start) + emoji + draft.slice(end);
    if (next.length > 1500) {
      toast.error('Tin nhắn tối đa 1500 ký tự.');
      return;
    }
    handleDraftChange(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = Math.min(start + emoji.length, next.length);
      el.setSelectionRange(pos, pos);
    });
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      toast.error('Chỉ hỗ trợ ảnh (PNG, JPG, WebP, GIF).');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Dung lượng ảnh tối đa 5 MB.');
      return;
    }
    const previousKey = attachment?.key;
    try {
      const uploaded = await uploadMutation.mutateAsync(file);
      setAttachment(uploaded);
      if (previousKey && previousKey !== uploaded.key) {
        deleteAttachmentMutation.mutate(previousKey);
      }
    } catch {
      // Handled by mutation toast
    }
  }

  function handleRemoveAttachment() {
    if (!attachment) return;
    const key = attachment.key;
    setAttachment(null);
    if (key) {
      deleteAttachmentMutation.mutate(key);
    }
  }

  async function handleSend(e?: React.FormEvent) {
    e?.preventDefault();
    if (!effectivePeerId || sendMutation.isPending || uploadMutation.isPending)
      return;

    const text = draft.trim();
    if (!text && !attachment) {
      toast.error('Vui lòng nhập nội dung hoặc đính kèm tệp.');
      return;
    }

    try {
      await sendMutation.mutateAsync({
        content: text,
        ...(attachment
          ? {
              attachment_url: attachment.url,
              attachment_key: attachment.key,
              attachment_name: attachment.name,
              attachment_mime: attachment.mime,
              attachment_size: attachment.size,
            }
          : {}),
      });
      setDraft('');
      pendingAttachmentKeyRef.current = null;
      setAttachment(null);
      setEmojiOpen(false);
      emitTyping(effectivePeerId, false);
      textareaRef.current?.focus();
    } catch {
      // Handled by mutation toast
    }
  }

  const quickList = isTutor ? QUICK_REPLIES.tutor : QUICK_REPLIES.admin;
  const isPeerTyping = effectivePeerId ? Boolean(typingPeers[effectivePeerId]) : false;

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="HỖ TRỢ TRỰC TUYẾN · 1:1"
        title={isTutor ? 'Admin Mèo hỗ trợ' : 'Hỗ trợ Gia sư'}
        description={
          isTutor
            ? 'Chọn một Admin ở danh sách bên trái để trao đổi trực tiếp realtime.'
            : 'Chọn gia sư ở danh sách bên trái để trả lời hỗ trợ realtime.'
        }
      />

      {contactsQuery.isLoading ? (
        <LoadingState label="Đang tải danh sách liên hệ..." />
      ) : contactsQuery.isError ? (
        <ErrorState
          message="Không thể tải danh sách liên hệ."
          onRetry={() => void contactsQuery.refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_minmax(0,1fr)] lg:items-start">
          {/* Left: Admin / Tutor Contact List + Sticky Note */}
          <div
            className={`space-y-6 ${
              selectedPeerId ? 'hidden lg:block' : 'block'
            }`}
          >
            <aside className="border-2 border-border bg-white shadow-[5px_5px_0_var(--mint)]">
            <div className="border-b-2 border-border bg-cream p-3">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-extrabold">
                  {isTutor ? 'Danh sách Admin' : 'Danh sách Gia sư'}
                </h2>
                <span className="rounded border border-border bg-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums">
                  {contacts.length}
                </span>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Tìm theo tên..."
                  className="h-8 bg-white pl-8 text-xs"
                />
              </div>
            </div>

            <div className="max-h-[540px] divide-y divide-border/15 overflow-y-auto">
              {filteredContacts.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground">
                  Không tìm thấy liên hệ phù hợp.
                </div>
              ) : (
                filteredContacts.map((c) => {
                  const isActive = c.id === effectivePeerId;
                  const preview = c.last_message
                    ? c.last_message.content ||
                      (c.last_message.attachment_name
                        ? 'Đã gửi một ảnh'
                        : '')
                    : 'Chưa có tin nhắn';

                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectPeer(c.id)}
                      className={`flex w-full items-center gap-3 px-3 py-3 text-left transition-colors hover:bg-primary/20 ${
                        isActive ? 'bg-primary/35' : 'bg-white'
                      }`}
                    >
                      <div className="relative shrink-0">
                        <span className="grid size-10 place-items-center overflow-hidden rounded-full border-2 border-border bg-mint text-xs font-extrabold text-[#2d2540]">
                          {getAvatarSrc(c.avatar_url, c.role) ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={getAvatarSrc(c.avatar_url, c.role)!}
                              alt={c.full_name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(c.full_name)
                          )}
                        </span>
                        <span
                          title={c.is_online ? 'Đang trực tuyến' : 'Ngoại tuyến'}
                          className={`absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white ${
                            c.is_online ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <b className="truncate text-[13px] font-extrabold">
                            {c.full_name}
                          </b>
                          {c.unread_count > 0 && (
                            <span className="inline-flex min-w-5 items-center justify-center rounded-full border border-border bg-[#b9384d] px-1.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                              {c.unread_count}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {preview}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
            </aside>

            <div className="relative rotate-1 border-2 border-[#2d2540] bg-primary px-4 pt-5 pb-4 text-[#2d2540] shadow-[5px_5px_0_var(--pink)]">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-[10px] left-1/2 -ml-[31px] h-[19px] w-[62px] -rotate-4 bg-[#69dfe1bb]"
              />
              <div className="mb-1.5 font-hand text-[25px] leading-[1.2]">
                Mèo trực tổng đài! ♡
              </div>
              <p className="text-[13px] leading-relaxed">
                Hỏi gì cũng được, trừ xin đáp án đề thi của Admin. Mèo sẽ cố
                gắng cứu cô khỏi lịch trùng và học phí đi lạc!
              </p>
            </div>
          </div>

          {/* Right: 1:1 Chat Box */}
          <section
            aria-label="Cuộc trò chuyện"
            className={`min-w-0 border-2 border-border bg-white shadow-[6px_6px_0_var(--pink)] ${
              !selectedPeerId && contacts.length > 0 ? 'hidden lg:block' : 'block'
            }`}
          >
            {!activePeer ? (
              <div className="p-8">
                <EmptyState
                  framed={false}
                  title="Chưa có cuộc trò chuyện"
                  description={
                    isTutor
                      ? 'Hiện chưa có tài khoản Admin nào hoạt động.'
                      : 'Chọn một gia sư bên trái để bắt đầu trò chuyện.'
                  }
                />
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="flex items-center gap-3 border-b-2 border-border bg-white px-4 py-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="lg:hidden"
                    onClick={() => setSelectedPeerId(null)}
                    aria-label="Quay lại danh sách"
                  >
                    <ArrowLeft className="size-4" />
                  </Button>

                  <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-border bg-mint text-sm font-extrabold text-[#2d2540]">
                    {getAvatarSrc(activePeer.avatar_url, activePeer.role) ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={getAvatarSrc(activePeer.avatar_url, activePeer.role)!}
                        alt={activePeer.full_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getInitials(activePeer.full_name)
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-base font-extrabold">
                      {activePeer.full_name}
                    </h2>
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span
                        className={`inline-block size-2 rounded-full border border-border ${
                          activePeer.is_online ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      />
                      <span>
                        {isPeerTyping
                          ? 'Đang nhập tin nhắn...'
                          : activePeer.is_online
                            ? 'Đang trực tuyến'
                            : 'Ngoại tuyến'}
                      </span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setMsgSearchOpen((v) => !v)}
                    aria-label="Tìm tin nhắn"
                    title="Tìm tin nhắn"
                  >
                    <Search className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setInfoOpen(true)}
                    aria-label="Thông tin cuộc trò chuyện"
                    title="Thông tin"
                  >
                    <Info className="size-4" />
                  </Button>
                </div>

                {/* Search bar */}
                {msgSearchOpen && (
                  <div className="flex items-center gap-2 border-b border-border bg-white px-4 py-2">
                    <Input
                      value={msgQuery}
                      onChange={(e) => setMsgQuery(e.target.value)}
                      placeholder="Tìm trong cuộc trò chuyện..."
                      className="h-8 flex-1 text-xs"
                    />
                    <span className="text-[11px] font-bold text-muted-foreground tabular-nums">
                      {messages.length} tin
                    </span>
                    {msgQuery && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setMsgQuery('')}
                      >
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                )}

                {/* Notebook Grid Chat Log */}
                <div
                  ref={logRef}
                  role="log"
                  aria-live="polite"
                  className="flex h-[400px] flex-col gap-3.5 overflow-y-auto px-4 py-5"
                  style={{
                    backgroundColor: '#fffdf7',
                    backgroundImage:
                      'linear-gradient(rgba(45,37,64,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(45,37,64,0.06) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                >
                  {messagesQuery.isLoading ? (
                    <LoadingState label="Đang tải tin nhắn..." />
                  ) : messages.length === 0 ? (
                    <div className="m-auto text-center text-xs font-semibold text-muted-foreground">
                      {msgQuery
                        ? 'Không tìm thấy tin nhắn phù hợp.'
                        : 'Chưa có tin nhắn. Gửi một lời chào nhé! 🐾'}
                    </div>
                  ) : (
                    messages.map((m, idx) => {
                      const prev = idx > 0 ? messages[idx - 1] : null;
                      const day = formatHcmDateVi(m.created_at);
                      const prevDay = prev
                        ? formatHcmDateVi(prev.created_at)
                        : '';
                      const showDate = day !== prevDay;
                      const mine = m.sender_id === user?.id;

                      return (
                        <div key={m.id} className="flex flex-col gap-2">
                          {showDate && (
                            <div className="self-center rounded-full border border-border bg-white px-3 py-0.5 text-[11px] font-bold text-muted-foreground">
                              {day}
                            </div>
                          )}

                          <div
                            className={`flex max-w-[85%] flex-col ${
                              mine
                                ? 'self-end items-end'
                                : 'self-start items-start'
                            }`}
                          >
                            <div
                              className={`mb-1 text-[11px] font-bold text-muted-foreground ${
                                mine ? 'pr-10' : 'pl-10'
                              }`}
                            >
                              {mine ? 'Bạn' : activePeer.full_name}
                            </div>

                            <div
                              className={`flex items-end gap-2 ${
                                mine ? 'flex-row-reverse' : ''
                              }`}
                            >
                              <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-border bg-mint text-[11px] font-extrabold text-[#2d2540]">
                                {mine ? (
                                  getAvatarSrc(user?.avatar_url, user?.role) ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                      src={getAvatarSrc(user?.avatar_url, user?.role)!}
                                      alt={user?.full_name || 'Bạn'}
                                      className="h-full w-full object-cover"
                                    />
                                  ) : (
                                    getInitials(user?.full_name || 'Bạn')
                                  )
                                ) : getAvatarSrc(activePeer.avatar_url, activePeer.role) ? (
                                  /* eslint-disable-next-line @next/next/no-img-element */
                                  <img
                                    src={getAvatarSrc(activePeer.avatar_url, activePeer.role)!}
                                    alt={activePeer.full_name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  getInitials(activePeer.full_name)
                                )}
                              </span>

                              <div className="flex min-w-0 flex-col gap-1.5">
                                {m.content && (
                                  <div
                                      className={`min-w-0 border-2 border-[#2d2540] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words text-[#2d2540] ${
                                        mine
                                          ? 'rounded-[13px_13px_3px_13px] bg-[#f4b4db] shadow-[3px_3px_0_var(--primary)]'
                                          : 'rounded-[13px_13px_13px_3px] bg-white shadow-[3px_3px_0_var(--mint)]'
                                      }`}
                                  >
                                    <p>{m.content}</p>
                                  </div>
                                )}

                                {m.attachment_url &&
                                  (isImageMime(m.attachment_mime) ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewImageUrl(m.attachment_url)
                                      }
                                      className={`block cursor-zoom-in overflow-hidden border-2 border-[#2d2540] transition-opacity hover:opacity-90 ${
                                        mine
                                          ? 'rounded-[13px_13px_3px_13px] shadow-[3px_3px_0_var(--primary)]'
                                          : 'rounded-[13px_13px_13px_3px] shadow-[3px_3px_0_var(--mint)]'
                                      }`}
                                      title="Nhấn để xem ảnh lớn"
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img
                                        src={m.attachment_url}
                                        alt="Ảnh đính kèm"
                                        className="max-h-[200px] w-auto max-w-[260px] object-contain"
                                      />
                                    </button>
                                  ) : (
                                    <a
                                      href={m.attachment_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 border-2 border-[#2d2540] bg-white px-3 py-2 text-xs font-bold text-[#2d2540] no-underline shadow-[3px_3px_0_var(--mint)] hover:bg-cream"
                                    >
                                      <FileText className="size-4 shrink-0" />
                                      <span className="truncate">
                                        {m.attachment_name ?? 'Tệp đính kèm'}
                                      </span>
                                      <Download className="ml-auto size-3.5 shrink-0" />
                                    </a>
                                  ))}
                              </div>
                            </div>

                            <div
                              className={`mt-1 text-[10px] text-muted-foreground ${
                                mine ? 'pr-10' : 'pl-10'
                              }`}
                            >
                              {toHcmTimeHm(m.created_at)}
                              {mine &&
                                (m.read_at ? ' · ✓✓ Đã đọc' : ' · ✓ Đã gửi')}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Compose Form */}
                <form
                  onSubmit={(e) => void handleSend(e)}
                  className="border-t-2 border-border bg-white p-3.5"
                >
                  {/* Quick replies */}
                  <div className="mb-2.5 flex flex-wrap gap-1.5">
                    {quickList.map((text) => (
                      <button
                        key={text}
                        type="button"
                        onClick={() => handleDraftChange(text)}
                        className="rounded-full border-[1.5px] border-border bg-white px-2.5 py-1 text-[11px] font-semibold hover:bg-primary"
                      >
                        {text}
                      </button>
                    ))}
                  </div>

                  {/* Attachment preview (image only, no border/filename) */}
                  {attachment && (
                    <div className="mb-2.5 inline-flex items-start gap-1.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={attachment.url}
                        alt="Ảnh đã chọn"
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveAttachment}
                        aria-label="Xóa ảnh đính kèm"
                        title="Xóa ảnh"
                        className="grid size-6 place-items-center rounded-full border border-border bg-white text-xs font-extrabold text-[#b9384d] hover:bg-pink"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-end gap-2">
                    <Textarea
                      ref={textareaRef}
                      rows={2}
                      maxLength={1500}
                      value={draft}
                      onChange={(e) => handleDraftChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (
                          e.key === 'Enter' &&
                          !e.shiftKey &&
                          !e.nativeEvent.isComposing
                        ) {
                          e.preventDefault();
                          void handleSend();
                        }
                      }}
                      placeholder={
                        isTutor
                          ? `Nhắn ${activePeer.full_name} một lời…`
                          : `Nhập phản hồi cho ${activePeer.full_name}…`
                      }
                      className="min-h-[56px] max-h-[140px] flex-1 bg-cream text-[13px]"
                    />
                    <Button
                      type="submit"
                      loading={sendMutation.isPending}
                      disabled={uploadMutation.isPending}
                    >
                      <Send className="size-4" aria-hidden="true" />
                      Gửi
                    </Button>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <EmojiPicker open={emojiOpen} onOpenChange={setEmojiOpen} onSelect={insertEmoji} />

                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={uploadMutation.isPending}
                      onClick={() => fileInputRef.current?.click()}
                      aria-label="Đính kèm ảnh"
                      title="Đính kèm ảnh (tối đa 5 MB)"
                    >
                      <Paperclip className="size-4" />
                    </Button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => void handleFileSelect(e)}
                    />

                    <span className="text-[11px] text-muted-foreground">
                      Enter để gửi · Shift + Enter xuống dòng
                    </span>
                    <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">
                      {draft.length}/1500
                    </span>
                  </div>

                </form>
              </>
            )}
          </section>
        </div>
      )}

      <Dialog
        open={infoOpen}
        onOpenChange={setInfoOpen}
        code="HỖ TRỢ · 1:1"
        title="Thông tin cuộc trò chuyện"
        footer={
          <Button variant="secondary" onClick={() => setInfoOpen(false)}>
            Đóng
          </Button>
        }
      >
        {activePeer && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center overflow-hidden rounded-full border-2 border-border bg-mint font-extrabold">
                {getAvatarSrc(activePeer.avatar_url, activePeer.role) ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={getAvatarSrc(activePeer.avatar_url, activePeer.role)!}
                    alt={activePeer.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  getInitials(activePeer.full_name)
                )}
              </span>
              <div>
                <b className="block text-base">{activePeer.full_name}</b>
                <span className="text-xs text-muted-foreground">
                  {activePeer.role === 'admin'
                    ? 'Quản trị viên hệ thống'
                    : 'Gia sư'}
                  {activePeer.username ? ` · @${activePeer.username}` : ''}
                </span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Kênh trao đổi riêng 1:1 theo thời gian thực qua WebSocket. Hỗ trợ
              gửi ảnh tối đa 5 MB.
            </p>
          </div>
        )}
      </Dialog>

      <Dialog
        open={Boolean(previewImageUrl)}
        onOpenChange={(open) => {
          if (!open) setPreviewImageUrl(null);
        }}
        wide
        code="XEM ẢNH"
        title="Xem trước hình ảnh"
        footer={
          <div className="flex flex-wrap gap-2">
            {previewImageUrl && (
              <a
                href={previewImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 border-2 border-border bg-primary px-3 py-1.5 text-xs font-extrabold text-[#2d2540] shadow-[2px_2px_0_#2d2540]"
              >
                <Download className="size-3.5" />
                Mở ảnh gốc
              </a>
            )}
            <Button
              variant="secondary"
              onClick={() => setPreviewImageUrl(null)}
            >
              Đóng
            </Button>
          </div>
        }
      >
        {previewImageUrl && (
          <div className="flex max-h-[72vh] items-center justify-center overflow-auto bg-cream p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImageUrl}
              alt="Xem trước ảnh"
              className="max-h-[68vh] w-auto max-w-full border-2 border-[#2d2540] bg-white object-contain shadow-[4px_4px_0_var(--pink)]"
            />
          </div>
        )}
      </Dialog>
    </div>
  );
}
