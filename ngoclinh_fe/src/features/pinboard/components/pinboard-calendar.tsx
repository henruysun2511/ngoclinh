'use client';

import type { BoardItem } from '../lib/board';

function parseCalendarParts(ymd: string) {
  const [yy, mm, dd] = ymd.split('-').map(Number);
  const utc = new Date(Date.UTC(yy, (mm || 1) - 1, dd || 1));
  const wdays = [
    'Chủ Nhật',
    'Thứ Hai',
    'Thứ Ba',
    'Thứ Tư',
    'Thứ Năm',
    'Thứ Sáu',
    'Thứ Bảy',
  ];
  return {
    day: String(utc.getUTCDate()).padStart(2, '0'),
    monthYear: `THÁNG ${utc.getUTCMonth() + 1} · ${utc.getUTCFullYear()}`,
    weekday: wdays[utc.getUTCDay()] ?? '',
  };
}

export function shiftCalendarYmd(ymd: string, delta: number): string {
  const [yy, mm, dd] = ymd.split('-').map(Number);
  const utc = new Date(Date.UTC(yy, (mm || 1) - 1, (dd || 1) + delta));
  return utc.toISOString().slice(0, 10);
}

export function TearOffCalendarCard({
  entry,
  tearingPrevDate,
  onStepDay,
}: {
  entry: BoardItem;
  tearingPrevDate: string | null;
  onStepDay: (delta: number) => void;
}) {
  const currentYmd = entry.event_date || new Date().toISOString().slice(0, 10);
  const cur = parseCalendarParts(currentYmd);
  const tornParts = tearingPrevDate
    ? parseCalendarParts(tearingPrevDate)
    : null;

  return (
    <div
      className="relative flex h-full w-full cursor-pointer flex-col bg-white text-[#2d2540]"
      title="Bấm vào tờ lịch để xé và chuyển sang ngày tiếp theo"
    >
      <div
        className="flex items-center justify-between border-b-2 border-[#2d2540] px-3 py-2 text-[11px] font-extrabold tracking-wide text-[#2d2540]"
        style={{ backgroundColor: entry.color || '#e88ec6' }}
      >
        <span className="h-2.5 w-2.5 rounded-full border border-[#2d2540] bg-white" />
        <span>{cur.monthYear}</span>
        <span className="h-2.5 w-2.5 rounded-full border border-[#2d2540] bg-white" />
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center px-3 py-2 text-center">
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d566e]">
          {cur.weekday}
        </div>
        <div className="my-0.5 text-5xl font-black leading-none tracking-tight text-[#2d2540]">
          {cur.day}
        </div>
        {entry.text && (
          <div className="mt-1.5 line-clamp-2 font-hand text-sm text-[#5d566e]">
            {entry.text}
          </div>
        )}

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onStepDay(-1);
          }}
          className="absolute bottom-1.5 left-1.5 rounded border border-border/60 bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#5d566e] opacity-0 transition-opacity group-hover:opacity-100 hover:bg-muted"
          title="Lùi 1 ngày"
        >
          ← Trước
        </button>

        {tornParts && (
          <div className="calendar-tear-overlay absolute inset-0 z-20 flex flex-col items-center justify-center border-t border-dashed border-[#2d2540]/40 bg-white px-3 py-2 text-center shadow-lg">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#5d566e]">
              {tornParts.weekday}
            </div>
            <div className="my-0.5 text-5xl font-black leading-none tracking-tight text-[#2d2540]">
              {tornParts.day}
            </div>
            {entry.text && (
              <div className="mt-1.5 line-clamp-2 font-hand text-sm text-[#5d566e]">
                {entry.text}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
