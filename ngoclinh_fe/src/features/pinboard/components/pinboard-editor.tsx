'use client';
import type { CSSProperties } from 'react';
import { Copy, Layers, Trash2, ArrowDown, X } from 'lucide-react';
import { StateArt } from '@/components/common/state-art';
import { BotanicalSvg } from './pinboard-botanical';
import { MusicDeviceSvg } from './pinboard-music';
import { StampSvg } from './pinboard-stamp';
import { SelectDropdown } from '@/components/ui/select';
import {
  attachments,
  attachmentColors,
  botanicals,
  botanicalTapes,
  colors,
  envelopeSeals,
  envelopeStyleDefaults,
  envelopeStyles,
  letterPaperColors,
  musicStyles,
  paperStyles,
  photoFrames,
  repeatRules,
  stamps,
  stateArts,
  stringCurves,
  stringStyles,
  type BoardItem,
  type BotanicalId,
  type BotanicalTapeId,
  type EnvelopeSealId,
  type EnvelopeStyleId,
  type MusicStyleId,
  type PhotoFrameId,
  type RepeatRuleId,
  type StampId,
  type StateArtId,
  type StringCurveId,
  type StringStyleId,
} from '../lib/board';
import type { PinboardContext } from '../services/pinboard.service';
import { decorationSvg } from '../lib/decoration';

export function Decoration({ type, color }: { type: string; color: string }) {
  return (
    <span
      aria-hidden="true"
      className={`attachment ${type}`}
      style={{ '--att': color } as CSSProperties}
      dangerouslySetInnerHTML={{ __html: decorationSvg(type, color) }}
    />
  );
}
export function PinboardEditor({
  item,
  context,
  patch,
  action,
  close,
  replacePhoto,
  beginEdit,
  openEnvelope,
  onPickAudio,
  onRemoveAudio,
  uploadingAudio,
}: {
  item: BoardItem | undefined;
  context?: PinboardContext;
  patch: (p: Partial<BoardItem>) => void;
  action: (a: 'front' | 'back' | 'duplicate' | 'delete') => void;
  close: () => void;
  replacePhoto: () => void;
  beginEdit: () => void;
  openEnvelope?: (edit: boolean) => void;
  onPickAudio?: () => void;
  onRemoveAudio?: () => void;
  uploadingAudio?: boolean;
}) {
  const swatches = (
    key: 'color' | 'attColor',
    palette: string[],
    label: string,
  ) => (
    <>
      <span className="field mt-3 mb-2 text-xs font-bold">{label}</span>
      <div className="swatches">
        {palette.map((c) => (
          <button
            key={c}
            type="button"
            title={c}
            aria-label={`${label} ${c}`}
            aria-pressed={item?.[key] === c}
            className={`swatch ${item?.[key] === c ? 'active' : ''}`}
            style={{ background: c }}
            onClick={() => {
              beginEdit();
              patch({ [key]: c });
            }}
          />
        ))}
        <label className="swatch custom">
          <input
            aria-label={`${label} tùy chọn`}
            type="color"
            value={item?.[key]}
            onFocus={beginEdit}
            onChange={(e) => patch({ [key]: e.target.value })}
          />
        </label>
      </div>
    </>
  );
  return (
    <aside className="inspector" aria-label="Trang trí giấy">
      <div className="inspector-top">
        <h2>Trang trí giấy</h2>
        <button
          type="button"
          className="btn closepanel"
          aria-label="Đóng tùy chỉnh"
          onClick={close}
        >
          <X size={16} />
        </button>
      </div>
      {!item ? (
        <p className="inspector-empty">
          Chọn một tờ giấy hoặc ảnh trên bảng để chỉnh sửa ♡
        </p>
      ) : (
        <>
          {item.type === 'reminder' ? (
            <>
              <label className="field" htmlFor="pin-rem-title">
                Tiêu đề nhắc việc
              </label>
              <input
                id="pin-rem-title"
                type="text"
                maxLength={100}
                value={item.title}
                onFocus={beginEdit}
                onChange={(e) => patch({ title: e.target.value })}
              />
              <label className="field" htmlFor="pin-rem-text">
                Nội dung
              </label>
              <textarea
                id="pin-rem-text"
                maxLength={500}
                value={item.text}
                onFocus={beginEdit}
                onChange={(e) => patch({ text: e.target.value })}
              />
              <label className="field" htmlFor="pin-rem-at">
                Thời gian gửi thông báo
              </label>
              <input
                id="pin-rem-at"
                type="datetime-local"
                value={item.remind_at ?? ''}
                onFocus={beginEdit}
                onChange={(e) => patch({ remind_at: e.target.value })}
              />
              <label className="field" htmlFor="pin-rem-repeat">
                Lặp lại
              </label>
              <SelectDropdown
                id="pin-rem-repeat"
                value={item.repeat_rule ?? 'none'}
                onChange={(val) => {
                  beginEdit();
                  patch({ repeat_rule: val as RepeatRuleId });
                }}
                options={Object.entries(repeatRules).map(([v, l]) => ({
                  value: v,
                  label: l,
                }))}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'student_note' ? (
            <>
              <label className="field" htmlFor="pin-stu-select">
                Liên kết học sinh
              </label>
              <SelectDropdown
                id="pin-stu-select"
                value={item.student_id ?? ''}
                onChange={(val) => {
                  beginEdit();
                  patch({ student_id: val || null });
                }}
                options={[
                  { value: '', label: 'Chưa chọn học sinh' },
                  ...(context?.students ?? []).map((s) => ({
                    value: s.id,
                    label: s.full_name,
                  })),
                ]}
              />
              <label className="field" htmlFor="pin-stu-text">
                Nội dung ghi chú
              </label>
              <textarea
                id="pin-stu-text"
                maxLength={1000}
                value={item.text}
                onFocus={beginEdit}
                onChange={(e) => patch({ text: e.target.value })}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'session_pin' ? (
            <>
              <label className="field" htmlFor="pin-sess-select">
                Buổi học hiển thị
              </label>
              <SelectDropdown
                id="pin-sess-select"
                value={item.lesson_id ?? ''}
                onChange={(val) => {
                  beginEdit();
                  patch({ lesson_id: val || null });
                }}
                options={[
                  { value: '', label: 'Tự động (lịch học tiếp theo)' },
                  ...(context?.sessions ?? []).map((s) => ({
                    value: s.id,
                    label: `${s.student_name} · ${new Date(s.start_at).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`,
                  })),
                ]}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'debt_pin' ? (
            <>
              <label className="field" htmlFor="pin-debt-select">
                Công nợ học sinh
              </label>
              <SelectDropdown
                id="pin-debt-select"
                value={item.student_id ?? ''}
                onChange={(val) => {
                  beginEdit();
                  patch({ student_id: val || null });
                }}
                options={[
                  { value: '', label: 'Tự động (công nợ cao nhất)' },
                  ...(context?.students ?? []).map((s) => {
                    const d = context?.debts.find((x) => x.student_id === s.id);
                    return {
                      value: s.id,
                      label: d
                        ? `${s.full_name} (nợ ${new Intl.NumberFormat('vi-VN').format(d.remaining_amount)}đ)`
                        : s.full_name,
                    };
                  }),
                ]}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'task_pin' ? (
            <>
              <label className="field" htmlFor="pin-task-select">
                Công việc cần theo dõi
              </label>
              <SelectDropdown
                id="pin-task-select"
                value={item.task_id ?? ''}
                onChange={(val) => {
                  beginEdit();
                  patch({ task_id: val || null });
                }}
                options={[
                  { value: '', label: 'Tự động (việc mới nhất)' },
                  ...(context?.tasks ?? []).map((t) => ({
                    value: t.id,
                    label: t.title,
                  })),
                ]}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'string' ? (
            <>
              <label className="field" htmlFor="pin-string-style">
                Loại dây treo
              </label>
              <SelectDropdown
                id="pin-string-style"
                value={item.string_style ?? 'rope'}
                onChange={(val) => {
                  beginEdit();
                  patch({ string_style: val as StringStyleId });
                }}
                options={Object.entries(stringStyles).map(([v, l]) => ({
                  value: v,
                  label: l,
                }))}
              />
              <label className="field" htmlFor="pin-string-curve">
                Dáng dây
              </label>
              <SelectDropdown
                id="pin-string-curve"
                value={item.string_curve ?? 'sag'}
                onChange={(val) => {
                  beginEdit();
                  patch({ string_curve: val as StringCurveId });
                }}
                options={Object.entries(stringCurves).map(([v, l]) => ({
                  value: v,
                  label: l,
                }))}
              />
              {(item.string_style ?? 'rope') === 'ribbon' &&
                swatches('attColor', attachmentColors, 'Màu dây ruy băng')}
              <p className="mt-3 rounded border border-[#ded4e4] bg-muted/40 p-2 text-[11px] text-muted-foreground">
                Kéo ảnh hoặc giấy ghi chú chạm vào dây để tự động kẹp bằng kẹp
                gỗ. Khi kéo dây, các vật phẩm đang treo sẽ di chuyển cùng dây.
              </p>
            </>
          ) : item.type === 'art' ? (
            <>
              <span className="field mb-2 text-xs font-bold">
                Danh sách State Art
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.entries(stateArts) as [StateArtId, string][]).map(
                  ([kind, label]) => (
                    <button
                      type="button"
                      key={kind}
                      className={`flex flex-col items-center gap-1 rounded-md border p-1.5 text-[11px] font-semibold transition-colors ${
                        (item.art ?? 'empty') === kind
                          ? 'border-border bg-primary/40'
                          : 'border-[#ded4e4] bg-white hover:bg-muted/50'
                      }`}
                      onClick={() => {
                        beginEdit();
                        patch({ art: kind });
                      }}
                    >
                      <StateArt kind={kind} className="h-11 w-full" />
                      <span>{label}</span>
                    </button>
                  ),
                )}
              </div>
              <label className="field" htmlFor="pin-art-caption">
                Chú thích
              </label>
              <input
                id="pin-art-caption"
                type="text"
                maxLength={160}
                placeholder="Ghi chú ngắn (tùy chọn)"
                value={item.caption}
                onFocus={beginEdit}
                onChange={(e) => patch({ caption: e.target.value })}
              />
            </>
          ) : item.type === 'event' ? (
            <>
              <label className="field" htmlFor="pin-event-date">
                Ngày sự kiện
              </label>
              <input
                id="pin-event-date"
                type="date"
                value={item.event_date ?? ''}
                onFocus={beginEdit}
                onChange={(e) => patch({ event_date: e.target.value })}
              />
              <label className="field" htmlFor="pin-event-text">
                Mô tả / Deadline
              </label>
              <textarea
                id="pin-event-text"
                maxLength={200}
                value={item.text}
                onFocus={beginEdit}
                onChange={(e) => patch({ text: e.target.value })}
              />
              {swatches('color', colors, 'Màu nền')}
            </>
          ) : item.type === 'goal' ? (
            <>
              <label className="field" htmlFor="pin-goal-title">
                Tên mục tiêu
              </label>
              <input
                id="pin-goal-title"
                type="text"
                maxLength={100}
                value={item.title}
                onFocus={beginEdit}
                onChange={(e) => patch({ title: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="field" htmlFor="pin-goal-cur">
                    Hiện tại
                  </label>
                  <input
                    id="pin-goal-cur"
                    type="number"
                    min={0}
                    max={100000}
                    value={item.goal_current ?? 0}
                    onFocus={beginEdit}
                    onChange={(e) =>
                      patch({
                        goal_current: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="field" htmlFor="pin-goal-target">
                    Mục tiêu
                  </label>
                  <input
                    id="pin-goal-target"
                    type="number"
                    min={1}
                    max={100000}
                    value={item.goal_target ?? 1}
                    onFocus={beginEdit}
                    onChange={(e) =>
                      patch({
                        goal_target: Math.max(1, Number(e.target.value) || 1),
                      })
                    }
                  />
                </div>
              </div>
              <label className="field" htmlFor="pin-goal-unit">
                Đơn vị
              </label>
              <input
                id="pin-goal-unit"
                type="text"
                maxLength={30}
                placeholder="buổi, trang, giờ..."
                value={item.goal_unit ?? ''}
                onFocus={beginEdit}
                onChange={(e) => patch({ goal_unit: e.target.value })}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'quote' ? (
            <>
              <label className="field" htmlFor="pin-quote-text">
                Câu truyền cảm hứng
              </label>
              <textarea
                id="pin-quote-text"
                maxLength={500}
                value={item.text}
                onFocus={beginEdit}
                onChange={(e) => patch({ text: e.target.value })}
              />
              <label className="field" htmlFor="pin-quote-author">
                Lời nhắn / Tác giả
              </label>
              <input
                id="pin-quote-author"
                type="text"
                maxLength={80}
                value={item.date}
                onFocus={beginEdit}
                onChange={(e) => patch({ date: e.target.value })}
              />
              <label className="field" htmlFor="pin-quote-font">
                Chữ
              </label>
              <SelectDropdown
                id="pin-quote-font"
                value={item.font}
                onChange={(val) => {
                  beginEdit();
                  patch({ font: val as BoardItem['font'] });
                }}
                options={[
                  { value: 'normal', label: 'Thường' },
                  { value: 'hand', label: 'Viết tay' },
                ]}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'habit' ? (
            <>
              <label className="field" htmlFor="pin-habit-title">
                Tiêu đề
              </label>
              <input
                id="pin-habit-title"
                type="text"
                maxLength={100}
                value={item.title}
                onFocus={beginEdit}
                onChange={(e) => patch({ title: e.target.value })}
              />
              <label className="field" htmlFor="pin-habit-label">
                Tên thói quen
              </label>
              <input
                id="pin-habit-label"
                type="text"
                maxLength={120}
                value={item.text}
                onFocus={beginEdit}
                onChange={(e) => patch({ text: e.target.value })}
              />
              {swatches('color', colors, 'Màu thẻ')}
            </>
          ) : item.type === 'music' ? (
            <>
              <span className="field mt-1 mb-1.5 text-xs font-bold">
                Kiểu hộp phát nhạc
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  Object.entries(musicStyles) as [MusicStyleId, string][]
                ).map(([styleId, label]) => (
                  <button
                    key={styleId}
                    type="button"
                    className={`flex flex-col items-center gap-1 rounded border-2 p-1.5 text-[11px] font-bold ${
                      (item.music_style ?? 'cassette') === styleId
                        ? 'border-border bg-primary/40 text-[#2d2540]'
                        : 'border-[#ded4e4] bg-white hover:bg-muted'
                    }`}
                    onClick={() => {
                      beginEdit();
                      patch({ music_style: styleId });
                    }}
                  >
                    <MusicDeviceSvg
                      styleId={styleId}
                      color={item.color}
                      className="h-10 w-full"
                    />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <label className="field mt-3" htmlFor="pin-music-title">
                Tên bài hát / nhãn hiển thị
              </label>
              <input
                id="pin-music-title"
                type="text"
                maxLength={100}
                value={item.title}
                onFocus={beginEdit}
                onChange={(e) => patch({ title: e.target.value })}
                placeholder="Giai điệu yêu thích"
              />
              <span className="field mt-3 mb-1.5 text-xs font-bold">
                File nhạc ({item.audio_name ? item.audio_name : 'Chưa chọn'})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn primary flex-1"
                  disabled={uploadingAudio}
                  onClick={() => onPickAudio?.()}
                >
                  {uploadingAudio ? 'Đang tải...' : item.audio_url ? 'Đổi nhạc' : 'Chọn nhạc từ máy'}
                </button>
                {item.audio_url && (
                  <button
                    type="button"
                    className="btn"
                    onClick={() => onRemoveAudio?.()}
                  >
                    Xóa nhạc
                  </button>
                )}
              </div>
              {swatches(
                'color',
                ['#f3d1e4', '#a5d6a7', '#f6c964', '#b8d8f8', '#e4dcf2', '#f7c5b2'],
                'Màu hộp nhạc',
              )}
            </>
          ) : item.type === 'stamp' ? (
            <>
              <span className="field mt-1 mb-1.5 text-xs font-bold">
                Chọn tem bưu điện ({Object.keys(stamps).length} loại)
              </span>
              <div className="grid max-h-64 grid-cols-3 gap-1.5 overflow-y-auto pr-1">
                {(Object.entries(stamps) as [StampId, string][]).map(
                  ([kind, label]) => (
                    <button
                      type="button"
                      key={kind}
                      className={`flex flex-col items-center gap-1 rounded border-2 p-1 text-[10px] font-bold ${
                        (item.stamp_kind ?? 'love_mail') === kind
                          ? 'border-border bg-primary/40 text-[#2d2540]'
                          : 'border-[#ded4e4] bg-white hover:bg-muted'
                      }`}
                      onClick={() => {
                        beginEdit();
                        patch({ stamp_kind: kind });
                      }}
                    >
                      <StampSvg kind={kind} className="h-10 w-full" />
                      <span className="line-clamp-1">{label}</span>
                    </button>
                  ),
                )}
              </div>
              <label className="field mt-3" htmlFor="pin-stamp-caption">
                Chữ trên tem (tùy chọn)
              </label>
              <input
                id="pin-stamp-caption"
                type="text"
                maxLength={24}
                value={item.caption}
                onFocus={beginEdit}
                onChange={(e) => patch({ caption: e.target.value })}
                placeholder="VD: LOVE MAIL"
              />
            </>
          ) : item.type === 'botanical' ? (
            <>
              <span className="field mt-1 mb-1.5 text-xs font-bold">
                Chọn hoa ép / lá cây ({Object.keys(botanicals).length} loại)
              </span>
              <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                {(Object.entries(botanicals) as [BotanicalId, string][]).map(
                  ([kind, label]) => (
                    <button
                      type="button"
                      key={kind}
                      className={`flex flex-col items-center gap-1 rounded border-2 p-1.5 text-[11px] font-bold ${
                        (item.botanical_kind ?? 'lavender') === kind
                          ? 'border-border bg-pink/30 text-[#2d2540]'
                          : 'border-[#ded4e4] bg-white hover:bg-muted'
                      }`}
                      onClick={() => {
                        beginEdit();
                        patch({ botanical_kind: kind });
                      }}
                    >
                      <BotanicalSvg
                        kind={kind}
                        tape={item.botanical_tape ?? 'washi_beige'}
                        className="h-10 w-full"
                      />
                      <span>{label}</span>
                    </button>
                  ),
                )}
              </div>
              <label className="field mt-3" htmlFor="pin-botanical-caption">
                Chú thích nhỏ
              </label>
              <input
                id="pin-botanical-caption"
                type="text"
                maxLength={160}
                value={item.caption}
                onFocus={beginEdit}
                onChange={(e) => patch({ caption: e.target.value })}
              />
              <span className="field mt-3 mb-1.5 text-xs font-bold">
                Kiểu dán giữ hoa (ở giữa cành)
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  Object.entries(botanicalTapes) as [BotanicalTapeId, string][]
                ).map(([tapeId, label]) => (
                  <button
                    key={tapeId}
                    type="button"
                    className={`rounded border-2 px-2 py-1.5 text-left text-[11px] font-bold ${
                      (item.botanical_tape ?? 'washi_beige') === tapeId
                        ? 'border-border bg-primary text-[#2d2540]'
                        : 'border-[#ded4e4] bg-white hover:bg-muted'
                    }`}
                    onClick={() => {
                      beginEdit();
                      patch({ botanical_tape: tapeId });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : item.type === 'calendar' ? (
            <>
              <label className="field" htmlFor="pin-cal-date">
                Ngày hiện tại trên lịch
              </label>
              <input
                id="pin-cal-date"
                type="date"
                value={item.event_date || new Date().toISOString().slice(0, 10)}
                onFocus={beginEdit}
                onChange={(e) => patch({ event_date: e.target.value })}
              />
              <label className="field mt-2" htmlFor="pin-cal-note">
                Lời nhắn trên tờ lịch
              </label>
              <textarea
                id="pin-cal-note"
                rows={3}
                maxLength={200}
                value={item.text}
                onFocus={beginEdit}
                onChange={(e) => patch({ text: e.target.value })}
              />
              {swatches('color', colors, 'Màu đầu lịch')}
            </>
          ) : item.type === 'envelope' ? (
            <>
              <div className="mb-2 flex gap-2">
                <button
                  type="button"
                  className="btn primary flex-1"
                  onClick={() => openEnvelope?.(false)}
                >
                  Mở thư
                </button>
                <button
                  type="button"
                  className="btn flex-1"
                  onClick={() => openEnvelope?.(true)}
                >
                  Viết thư
                </button>
              </div>
              <span className="field mt-2 mb-1.5 text-xs font-bold">
                Kiểu phong bì
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  Object.entries(envelopeStyles) as [EnvelopeStyleId, string][]
                ).map(([styleId, label]) => (
                  <button
                    key={styleId}
                    type="button"
                    className={`rounded border-2 px-2 py-1.5 text-left text-[11px] font-bold ${
                      (item.envelope_style ?? 'love') === styleId
                        ? 'border-border bg-primary text-[#2d2540]'
                        : 'border-[#ded4e4] bg-white hover:bg-muted'
                    }`}
                    onClick={() => {
                      beginEdit();
                      const def = envelopeStyleDefaults[styleId];
                      patch({
                        envelope_style: styleId,
                        color: def.color,
                        envelope_seal: def.seal,
                        letter_paper_color: def.paper,
                      });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span className="field mt-3 mb-1.5 text-xs font-bold">
                Dấu niêm phong & trang trí
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  Object.entries(envelopeSeals) as [EnvelopeSealId, string][]
                ).map(([sealId, label]) => (
                  <button
                    key={sealId}
                    type="button"
                    className={`rounded border-2 px-2 py-1.5 text-left text-[11px] font-bold ${
                      (item.envelope_seal ?? 'heart_clip') === sealId
                        ? 'border-border bg-pink text-[#2d2540]'
                        : 'border-[#ded4e4] bg-white hover:bg-muted'
                    }`}
                    onClick={() => {
                      beginEdit();
                      patch({ envelope_seal: sealId });
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {swatches(
                'color',
                ['#f3d1e4', '#d7c097', '#e4dcf2', '#fcf7e4', '#ffffff', '#453e52', '#d7e9f7', '#d8eee4'],
                'Màu phong bì',
              )}
              <span className="field mt-3 mb-1.5 text-xs font-bold">
                Màu giấy bên trong
              </span>
              <div className="swatches">
                {letterPaperColors.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Màu giấy ${hex}`}
                    className={`swatch ${(item.letter_paper_color ?? '#fffdfc') === hex ? 'active' : ''}`}
                    style={{ background: hex }}
                    onClick={() => {
                      beginEdit();
                      patch({ letter_paper_color: hex });
                    }}
                  />
                ))}
              </div>
              <label className="field mt-3" htmlFor="pin-env-caption">
                Dòng chữ mặt trước
              </label>
              <input
                id="pin-env-caption"
                type="text"
                maxLength={160}
                value={item.caption}
                onFocus={beginEdit}
                onChange={(e) => patch({ caption: e.target.value })}
              />
              <label className="mt-3 flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={item.letter_sealed ?? true}
                  onChange={(e) => {
                    beginEdit();
                    patch({ letter_sealed: e.target.checked });
                  }}
                />
                <span>Niêm phong phong bì</span>
              </label>
            </>
          ) : item.type === 'photo' ? (
            <>
              <label className="field" htmlFor="pin-caption">
                Chú thích ảnh
              </label>
              <textarea
                id="pin-caption"
                maxLength={160}
                value={item.caption}
                onFocus={beginEdit}
                onChange={(e) => patch({ caption: e.target.value })}
              />
              <button type="button" className="btn mt-2" onClick={replacePhoto}>
                Thay ảnh
              </button>
              <span className="field mt-3 mb-2 text-xs font-bold">
                Khung Polaroid ({Object.keys(photoFrames).length} kiểu)
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {(Object.entries(photoFrames) as [PhotoFrameId, string][]).map(
                  ([frameId, label]) => (
                    <button
                      type="button"
                      key={frameId}
                      title={label}
                      aria-label={label}
                      aria-pressed={(item.photo_frame ?? 'classic') === frameId}
                      data-frame={frameId}
                      className={`flex h-11 items-center justify-center rounded border-2 p-1.5 transition-transform hover:scale-105 ${
                        (item.photo_frame ?? 'classic') === frameId
                          ? 'border-border ring-2 ring-ring'
                          : 'border-[#ded4e4]'
                      }`}
                      onClick={() => {
                        beginEdit();
                        patch({ photo_frame: frameId });
                      }}
                    >
                      <span className="h-5 w-6 rounded-[2px] border border-[#2d254033] bg-white/95" />
                    </button>
                  ),
                )}
              </div>
            </>
          ) : (
            <>
              <label className="field" htmlFor="pin-title">
                Tiêu đề
              </label>
              <input
                id="pin-title"
                type="text"
                maxLength={100}
                value={item.title}
                onFocus={beginEdit}
                onChange={(e) => patch({ title: e.target.value })}
              />
              <label className="field" htmlFor="pin-text">
                {item.type === 'list' ? 'Mỗi dòng là một việc' : 'Nội dung'}
              </label>
              <textarea
                id="pin-text"
                maxLength={2000}
                value={
                  item.type === 'list'
                    ? item.checks.map((c) => c.text).join('\n')
                    : item.text
                }
                onFocus={beginEdit}
                onChange={(e) =>
                  patch(
                    item.type === 'list'
                      ? {
                          checks: e.target.value
                            .split('\n')
                            .slice(0, 30)
                            .map((text, j) => ({
                              text: text.slice(0, 200),
                              done:
                                item.checks[j]?.text === text &&
                                item.checks[j].done,
                            })),
                        }
                      : { text: e.target.value },
                  )
                }
              />
              {swatches('color', colors, 'Màu giấy')}
              <label className="field" htmlFor="pin-paper">
                Kiểu giấy
              </label>
              <SelectDropdown
                id="pin-paper"
                value={item.paper}
                onChange={(val) => {
                  beginEdit();
                  patch({ paper: val as BoardItem['paper'] });
                }}
                options={Object.entries(paperStyles).map(([v, l]) => ({
                  value: v,
                  label: l,
                }))}
              />
              {item.type === 'note' && (
                <>
                  <label className="field" htmlFor="pin-font">
                    Chữ
                  </label>
                  <SelectDropdown
                    id="pin-font"
                    value={item.font}
                    onChange={(val) => {
                      beginEdit();
                      patch({ font: val as BoardItem['font'] });
                    }}
                    options={[
                      { value: 'normal', label: 'Thường' },
                      { value: 'hand', label: 'Viết tay' },
                    ]}
                  />
                </>
              )}
              <label className="field" htmlFor="pin-date">
                Dòng ghi cuối giấy
              </label>
              <input
                id="pin-date"
                type="text"
                maxLength={80}
                value={item.date}
                onFocus={beginEdit}
                onChange={(e) => patch({ date: e.target.value })}
              />
            </>
          )}
          {item.type !== 'string' && (
            <>
              {item.parent_string_id && (
                <div className="mb-2 flex items-center justify-between gap-2 rounded border border-border bg-primary/25 px-2.5 py-1.5 text-[11px] font-bold">
                  <span>Đang kẹp trên dây</span>
                  <button
                    type="button"
                    className="underline hover:text-destructive"
                    onClick={() => {
                      beginEdit();
                      patch({ parent_string_id: null });
                    }}
                  >
                    Tháo ra
                  </button>
                </div>
              )}
              <hr />
              {item.type !== 'botanical' && (
                <>
                  <span className="field mb-2 text-xs font-bold">
                    Dán / ghim bằng
                  </span>
                  <div className="att-grid">
                    {Object.entries(attachments).map(([v, label]) => (
                      <button
                        type="button"
                        key={v}
                        aria-label={label}
                        aria-pressed={item.attachment === v}
                        className={`att-choice ${item.attachment === v ? 'active' : ''}`}
                        onClick={() => {
                          beginEdit();
                          patch({ attachment: v as BoardItem['attachment'] });
                        }}
                      >
                        <span className="mini">
                          <Decoration type={v} color={item.attColor} />
                        </span>
                        <small>{label}</small>
                      </button>
                    ))}
                  </div>
                  {swatches('attColor', attachmentColors, 'Màu phụ kiện')}
                </>
              )}
            </>
          )}
          <label className="field" htmlFor="pin-rotation">
            Góc xoay
          </label>
          <div className="controlrow">
            <input
              id="pin-rotation"
              type="range"
              min={-30}
              max={30}
              value={item.rot}
              onPointerDown={beginEdit}
              onKeyDown={beginEdit}
              onChange={(e) => patch({ rot: Number(e.target.value) })}
            />
            <output>{item.rot}°</output>
          </div>
          <div className="actionrow">
            <button
              type="button"
              className="btn"
              onClick={() => action('front')}
            >
              <Layers />
              Lên trên
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => action('back')}
            >
              <ArrowDown />
              Xuống dưới
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => action('duplicate')}
            >
              <Copy />
              Nhân bản
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => action('delete')}
            >
              <Trash2 />
              Xóa
            </button>
          </div>
        </>
      )}
    </aside>
  );
}
