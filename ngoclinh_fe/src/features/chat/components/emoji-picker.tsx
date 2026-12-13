'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Clock, Coffee, Flag, Heart, Leaf, Search, Smile, Trophy, Hand, Lightbulb, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EMOJI_GROUPS, normalizeEmojiSearch, type ChatEmoji } from '../data/emojis';

const GROUP_ICONS = [Smile, Hand, Heart, Leaf, Coffee, Trophy, Flag, Lightbulb];
const ALL_EMOJIS = EMOJI_GROUPS.flatMap((group) => group.items);

export function EmojiPicker({ open, onOpenChange, onSelect }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (emoji: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('faces');
  const [recent, setRecent] = useState<ChatEmoji[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const panelId = useId();
  const headingId = useId();
  const term = normalizeEmojiSearch(query);
  const group = EMOJI_GROUPS.find((item) => item.id === category) ?? EMOJI_GROUPS[0];
  const items = term
    ? ALL_EMOJIS.filter((item) => normalizeEmojiSearch(item.label).includes(term) || item.emoji.includes(query.trim()))
    : category === 'recent' ? recent : group.items;
  const title = term ? 'Kết quả tìm kiếm' : category === 'recent' ? 'Vừa dùng' : group.label;

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    function handleOutside(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) onOpenChange(false);
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onOpenChange(false);
      triggerRef.current?.focus();
    }
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open, onOpenChange]);

  function close() {
    onOpenChange(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={rootRef} className="relative shrink-0" onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) onOpenChange(false);
    }}>
      <Button ref={triggerRef} size="sm" variant="secondary" aria-label="Chọn emoji" title="Chọn emoji" aria-haspopup="dialog" aria-expanded={open} aria-controls={open ? panelId : undefined} onClick={() => onOpenChange(!open)} className={open ? 'bg-primary' : undefined}>
        <Smile className="size-4" aria-hidden="true" />
      </Button>
      {open && (
        <div id={panelId} role="dialog" aria-labelledby={headingId} className="absolute bottom-[calc(100%+14px)] left-0 z-40 w-[min(340px,calc(100vw-76px))] rounded-2xl border-2 border-border bg-card shadow-[5px_5px_0_var(--pink)]">
          <span aria-hidden="true" className="absolute -bottom-[7px] left-3 size-3 rotate-45 border-r-2 border-b-2 border-border bg-card" />
          <div className="flex items-center justify-between rounded-t-[14px] border-b-2 border-border bg-primary/30 px-3 py-2.5">
            <h3 id={headingId} className="text-sm font-extrabold">Một chút cảm xúc</h3>
            <button type="button" aria-label="Đóng bảng emoji" onClick={close} className="grid size-7 place-items-center rounded-full hover:bg-pink/30 focus-visible:outline-2 focus-visible:outline-ring"><X className="size-4" aria-hidden="true" /></button>
          </div>
          <div className="p-3">
            <label className="flex items-center gap-2 rounded-full border-2 border-border bg-background px-3 py-2 focus-within:ring-2 focus-within:ring-ring">
              <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault(); }} aria-label="Tìm emoji" placeholder="Tìm cảm xúc, trái tim, cà phê…" className="min-w-0 w-full bg-transparent text-xs outline-none" />
            </label>
            <div role="group" aria-label="Nhóm emoji" className="mt-3 grid grid-cols-9 gap-0.5">
              {[{ id: 'recent', label: 'Vừa dùng', Icon: Clock }, ...EMOJI_GROUPS.map((item, index) => ({ ...item, Icon: GROUP_ICONS[index] }))].map(({ id, label, Icon }) => (
                <button key={id} type="button" title={label} aria-label={label} aria-pressed={!term && category === id} onClick={() => { setCategory(id); setQuery(''); }} className={`grid h-8 place-items-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-ring ${!term && category === id ? 'border-border bg-mint shadow-[2px_2px_0_var(--border)]' : 'border-transparent text-muted-foreground hover:bg-pink/20 hover:text-foreground'}`}>
                  <Icon className="size-4" aria-hidden="true" />
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-muted-foreground">
              <h4>{title}</h4><span>{items.length} emoji</span>
            </div>
            <div className="mt-2 h-[180px] overflow-y-auto overscroll-contain" role="group" aria-label={title}>
              {items.length ? (
                <div className="grid grid-cols-7 gap-1 p-0.5">
                  {items.map((item) => (
                    <button key={item.emoji} type="button" title={item.label} aria-label={item.label} onClick={() => {
                      setRecent((previous) => [item, ...previous.filter((entry) => entry.emoji !== item.emoji)].slice(0, 28));
                      onSelect(item.emoji);
                    }} className="grid aspect-square min-w-0 place-items-center rounded-xl border border-transparent text-[25px] leading-none transition-colors hover:border-border hover:bg-primary/35 focus-visible:border-border focus-visible:bg-mint/30 focus-visible:outline-2 focus-visible:outline-ring" style={{ fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif' }}>
                      <span aria-hidden="true">{item.emoji}</span>
                    </button>
                  ))}
                </div>
              ) : <p className="px-2 py-8 text-center text-xs leading-5 text-muted-foreground">{term ? 'Chưa tìm thấy emoji. Thử từ khác nhé.' : 'Emoji bạn chọn sẽ xuất hiện ở đây.'}</p>}
            </div>
          </div>
          <div className="rounded-b-[14px] border-t border-border/15 px-3 py-2 text-[10px] text-muted-foreground">Chọn emoji để thêm vào tin nhắn</div>
        </div>
      )}
    </div>
  );
}
