'use client';

import { Loader2, Plus } from 'lucide-react';
import { StateArt } from '@/components/common/state-art';
import { HABIT_DAYS } from '../constant/pinboard.constant';
import type { BoardItem } from '../lib/board';
import type { PinboardContext } from '../services/pinboard.service';
import { BotanicalSvg } from './pinboard-botanical';
import { TearOffCalendarCard } from './pinboard-calendar';
import { EnvelopeSvg } from './pinboard-envelope';
import { StringCardContent } from './pinboard-hanging-string';
import { PinboardMusicCard } from './pinboard-music';
import {
  EventCardContent,
  GoalCardContent,
  SmartCardContent,
} from './pinboard-smart-cards';
import { StampSvg } from './pinboard-stamp';

export function PinboardItemContent({
  entry,
  context,
  uploadingPhotoId,
  tearingPrevDate,
  playingMusicId,
  activeMusicId,
  musicProgress,
  musicTime,
  onAdjustGoal,
  onToggleHabitDay,
  onToggleCheck,
  onStepCalendarDay,
  onOpenEnvelope,
  onPickPhoto,
  onSeekMusic,
}: {
  entry: BoardItem;
  context?: PinboardContext;
  uploadingPhotoId: string | null;
  tearingPrevDate: string | null;
  playingMusicId: string | null;
  activeMusicId: string | null;
  musicProgress: number;
  musicTime: { current: number; duration: number };
  onAdjustGoal: (id: string, delta: number) => void;
  onToggleHabitDay: (id: string, dayIdx: number) => void;
  onToggleCheck: (id: string, checkIdx: number) => void;
  onStepCalendarDay: (id: string, delta: number) => void;
  onOpenEnvelope: (id: string) => void;
  onPickPhoto: (id: string) => void;
  onSeekMusic: (id: string, ratio: number) => void;
}) {
  if (
    entry.type === 'reminder' ||
    entry.type === 'student_note' ||
    entry.type === 'session_pin' ||
    entry.type === 'debt_pin' ||
    entry.type === 'task_pin'
  ) {
    return <SmartCardContent entry={entry} context={context} />;
  }

  if (entry.type === 'string') {
    return <StringCardContent entry={entry} />;
  }

  if (entry.type === 'event') {
    return <EventCardContent entry={entry} />;
  }

  if (entry.type === 'goal') {
    return <GoalCardContent entry={entry} onAdjust={onAdjustGoal} />;
  }

  if (entry.type === 'quote') {
    return (
      <>
        <div className="quote-mark">“</div>
        <div className={`quote-text ${entry.font === 'hand' ? 'hand' : ''}`}>
          {entry.text || 'Viết câu nói truyền cảm hứng…'}
        </div>
        {entry.date && <div className="quote-author">♡ {entry.date}</div>}
      </>
    );
  }

  if (entry.type === 'habit') {
    return (
      <>
        <div className="habit-title">{entry.title || 'HABIT TRACKER'}</div>
        <div className="habit-days" onPointerDown={(e) => e.stopPropagation()}>
          {HABIT_DAYS.map((dayLabel, dayIdx) => {
            const checked = Boolean(entry.habit_days?.[dayIdx]);
            return (
              <div key={dayLabel} className="habit-day">
                <span>{dayLabel}</span>
                <button
                  type="button"
                  aria-pressed={checked}
                  aria-label={`${dayLabel} ${checked ? 'đã xong' : 'chưa xong'}`}
                  className={`habit-box ${checked ? 'checked' : ''}`}
                  onClick={() => onToggleHabitDay(entry.id, dayIdx)}
                >
                  {checked ? '✓' : ''}
                </button>
              </div>
            );
          })}
        </div>
        <div className="habit-label">{entry.text || 'Thói quen mỗi ngày'}</div>
      </>
    );
  }

  if (entry.type === 'art') {
    return (
      <>
        <StateArt
          kind={entry.art ?? 'empty'}
          className="min-h-0 w-full flex-1"
        />
        {entry.caption && <div className="art-caption">{entry.caption}</div>}
      </>
    );
  }

  if (entry.type === 'stamp') {
    return (
      <StampSvg
        kind={entry.stamp_kind ?? 'love_mail'}
        caption={entry.caption}
        className="h-full w-full"
      />
    );
  }

  if (entry.type === 'music') {
    const isCurrent = activeMusicId === entry.id;
    return (
      <PinboardMusicCard
        entry={entry}
        isPlaying={playingMusicId === entry.id}
        showSeekBar={isCurrent && Boolean(entry.audio_url)}
        progress={isCurrent ? musicProgress : 0}
        currentTime={isCurrent ? musicTime.current : 0}
        duration={isCurrent ? musicTime.duration : 0}
        onSeek={(ratio) => onSeekMusic(entry.id, ratio)}
      />
    );
  }

  if (entry.type === 'botanical') {
    return (
      <>
        <BotanicalSvg
          kind={entry.botanical_kind ?? 'lavender'}
          tape={entry.botanical_tape ?? 'washi_beige'}
          className="min-h-0 w-full flex-1"
        />
        {entry.caption && <div className="art-caption">{entry.caption}</div>}
      </>
    );
  }

  if (entry.type === 'calendar') {
    return (
      <TearOffCalendarCard
        entry={entry}
        tearingPrevDate={tearingPrevDate}
        onStepDay={(delta) => onStepCalendarDay(entry.id, delta)}
      />
    );
  }

  if (entry.type === 'envelope') {
    return (
      <div className="relative flex h-full w-full items-center justify-center">
        <EnvelopeSvg
          styleId={entry.envelope_style}
          sealId={entry.envelope_seal}
          color={entry.color}
          caption={entry.caption}
          sealed={entry.letter_sealed ?? true}
        />
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onOpenEnvelope(entry.id);
          }}
          className="absolute right-1.5 bottom-1.5 rounded-full border border-border bg-white/95 px-2 py-0.5 text-[10px] font-extrabold text-[#2d2540] opacity-0 shadow-sm transition-opacity group-hover:opacity-100 hover:bg-primary"
        >
          Mở thư
        </button>
      </div>
    );
  }

  if (entry.type === 'photo') {
    return (
      <>
        {entry.image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            className="photo-image"
            src={entry.image}
            alt={entry.caption || 'Ảnh Polaroid'}
            draggable={false}
          />
        ) : (
          <button
            type="button"
            className="photo-placeholder"
            disabled={uploadingPhotoId === entry.id}
            aria-label="Chọn ảnh cho khung Polaroid"
            onClick={(e) => {
              e.stopPropagation();
              onPickPhoto(entry.id);
            }}
          >
            {uploadingPhotoId === entry.id ? (
              <Loader2 className="size-7 animate-spin" />
            ) : (
              <Plus className="size-8" />
            )}
          </button>
        )}
        <div className="photo-caption">{entry.caption}</div>
      </>
    );
  }

  return (
    <>
      <h3 className="note-title">{entry.title || 'Giấy ghi chú'}</h3>
      <div className={`note-text ${entry.font === 'hand' ? 'hand' : ''}`}>
        {entry.type === 'list'
          ? entry.checks.map((c, j) => (
              <label key={j} className={`checkline ${c.done ? 'done' : ''}`}>
                <input
                  type="checkbox"
                  checked={c.done}
                  onChange={() => onToggleCheck(entry.id, j)}
                />
                <span>{c.text}</span>
              </label>
            ))
          : entry.text || 'Viết một điều bạn muốn nhớ…'}
      </div>
      {entry.type === 'list' && entry.checks.length > 0 && (
        <div className="list-summary">
          {entry.checks.filter((c) => c.done).length}/{entry.checks.length} hoàn
          thành
        </div>
      )}
      {entry.date && <div className="note-date">{entry.date}</div>}
    </>
  );
}
