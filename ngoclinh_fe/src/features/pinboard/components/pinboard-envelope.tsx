'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Loader2,
  Lock,
  MailOpen,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import {
  letterPaperColors,
  type BoardItem,
  type EnvelopeSealId,
  type EnvelopeStyleId,
} from '../lib/board';

function renderSealSvg(seal: EnvelopeSealId, style: EnvelopeStyleId) {
  if (seal === 'wax') {
    const waxFill = style === 'secret' ? '#d4b468' : '#96474c';
    return (
      <g transform="translate(128, 92)">
        <path
          d="M-21 -7 C-16 -18 -5 -22 6 -19 C17 -18 22 -8 20 3 C21 15 11 22 0 21 C-11 23 -21 16 -22 5 C-24 0 -22 -4 -21 -7 Z"
          fill={waxFill}
          stroke="#2d2540"
          strokeWidth="2"
        />
        <circle
          cx="0"
          cy="1"
          r="13"
          fill="none"
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="1.5"
        />
        <text
          x="0"
          y="7"
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontWeight="700"
          fontSize="17"
          fill="#ffffff"
        >
          L
        </text>
      </g>
    );
  }

  if (seal === 'ribbon') {
    return (
      <g transform="translate(128, 92)">
        <path
          d="M-4 3 L-13 23 L-2 17 L4 24 L4 3 Z"
          fill="#d787bc"
          stroke="#2d2540"
          strokeWidth="1.8"
        />
        <path
          d="M0 0 C-12 -14 -26 -10 -24 2 C-22 12 -8 9 0 2 C8 9 22 12 24 2 C26 -10 12 -14 0 0 Z"
          fill="#e89cd0"
          stroke="#2d2540"
          strokeWidth="1.8"
        />
        <rect
          x="-5"
          y="-5"
          width="10"
          height="10"
          rx="3"
          fill="#f2bae0"
          stroke="#2d2540"
          strokeWidth="1.6"
        />
      </g>
    );
  }

  if (seal === 'flower') {
    return (
      <g transform="translate(128, 92)">
        <path
          d="M0 20 L0 -6 M0 12 L-11 -2 M0 12 L11 -2"
          stroke="#6b8e6b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle
          cx="-11"
          cy="-4"
          r="7"
          fill="#e295c5"
          stroke="#2d2540"
          strokeWidth="1.4"
        />
        <circle
          cx="11"
          cy="-4"
          r="7"
          fill="#e295c5"
          stroke="#2d2540"
          strokeWidth="1.4"
        />
        <circle
          cx="0"
          cy="-12"
          r="8"
          fill="#e89cd0"
          stroke="#2d2540"
          strokeWidth="1.4"
        />
        <circle cx="-11" cy="-4" r="2.5" fill="#f6c964" />
        <circle cx="11" cy="-4" r="2.5" fill="#f6c964" />
        <circle cx="0" cy="-12" r="2.8" fill="#f6c964" />
      </g>
    );
  }

  if (seal === 'stamp') {
    return (
      <g transform="translate(198, 22)">
        <rect
          x="0"
          y="0"
          width="40"
          height="48"
          rx="2"
          fill="#fdf8ee"
          stroke="#2d2540"
          strokeWidth="1.8"
          strokeDasharray="3 2"
        />
        <rect x="5" y="5" width="30" height="26" fill="#d9eae3" />
        <path d="M7 29 L16 14 L23 23 L28 18 L34 29 Z" fill="#7aa499" />
        <circle cx="28" cy="11" r="4" fill="#f6c964" />
        <text
          x="20"
          y="42"
          textAnchor="middle"
          fontSize="6.5"
          fontWeight="800"
          fill="#2d2540"
        >
          LOVE MAIL
        </text>
      </g>
    );
  }

  if (seal === 'twine') {
    return (
      <g>
        <line
          x1="128"
          y1="8"
          x2="128"
          y2="168"
          stroke="#a98e63"
          strokeWidth="3.2"
        />
        <line
          x1="8"
          y1="88"
          x2="248"
          y2="88"
          stroke="#a98e63"
          strokeWidth="3.2"
        />
        <path
          d="M128 88 C114 70 98 76 105 88 C112 96 122 92 128 88 C134 92 144 96 151 88 C158 76 142 70 128 88 Z"
          fill="none"
          stroke="#8a7048"
          strokeWidth="2.8"
        />
        <path
          d="M128 88 L114 114 M128 88 L142 114"
          stroke="#8a7048"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
    );
  }

  return (
    <g transform="translate(128, 92)">
      <path
        d="M0 16 C-15 6 -22 -4 -17 -13 C-13 -20 -4 -18 0 -11 C4 -18 13 -20 17 -13 C22 -4 15 6 0 16 Z"
        fill="#c8709a"
        stroke="#2d2540"
        strokeWidth="2"
      />
    </g>
  );
}

export function EnvelopeSvg({
  styleId = 'love',
  sealId = 'heart_clip',
  color = '#f3d1e4',
  caption,
  sealed = true,
}: {
  styleId?: EnvelopeStyleId;
  sealId?: EnvelopeSealId;
  color?: string;
  caption?: string;
  sealed?: boolean;
}) {
  const isDark = styleId === 'secret';
  const lineStroke = '#2d2540';
  const textColor = isDark ? '#f8f5ff' : '#734b65';

  return (
    <svg
      viewBox="0 0 256 176"
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      {/* Paper body */}
      <rect
        x="6"
        y="6"
        width="244"
        height="164"
        rx="6"
        fill={color}
        stroke={lineStroke}
        strokeWidth="2.6"
      />

      {/* Airmail stripes */}
      {styleId === 'airmail' && (
        <g>
          {[14, 34, 54, 74, 94, 114, 134, 152].map((y, idx) => (
            <g key={y}>
              <rect
                x="8"
                y={y}
                width="7"
                height="12"
                fill={idx % 2 === 0 ? '#d96b6b' : '#7b9ec7'}
              />
              <rect
                x="241"
                y={y}
                width="7"
                height="12"
                fill={idx % 2 === 0 ? '#7b9ec7' : '#d96b6b'}
              />
            </g>
          ))}
        </g>
      )}

      {/* Side and bottom fold lines */}
      <path
        d="M8 168 L106 88 M248 168 L150 88"
        stroke={lineStroke}
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Top triangular flap */}
      {sealed ? (
        <path
          d="M8 8 L128 98 L248 8 Z"
          fill={color}
          stroke={lineStroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      ) : (
        <path
          d="M8 8 L128 52 L248 8"
          fill="none"
          stroke={lineStroke}
          strokeWidth="2.2"
          strokeDasharray="5 4"
        />
      )}

      {/* Seal / Decoration */}
      {renderSealSvg(sealId, styleId)}

      {/* Front caption */}
      {caption && (
        <text
          x="128"
          y="153"
          textAnchor="middle"
          fontFamily="var(--font-handwriting), cursive"
          fontStyle="italic"
          fontSize="15"
          fontWeight="600"
          fill={textColor}
        >
          {caption.length > 26 ? `${caption.slice(0, 25)}…` : caption}
        </text>
      )}
    </svg>
  );
}

export function EnvelopeLetterModal({
  item,
  startInEdit = false,
  onPatch,
  onUploadImage,
  onRemoveImage,
  onClose,
}: {
  item: BoardItem;
  startInEdit?: boolean;
  onPatch: (changes: Partial<BoardItem>) => void;
  onUploadImage: (file: File) => Promise<{ id: string; url: string }>;
  onRemoveImage: (imageId: string) => void;
  onClose: () => void;
}) {
  const [editing, setEditing] = useState(startInEdit);
  const [animStage, setAnimStage] = useState<'closed' | 'flap' | 'open'>(
    startInEdit ? 'open' : 'closed',
  );
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (startInEdit) {
      setAnimStage('open');
      return;
    }
    setAnimStage('closed');
    const t1 = window.setTimeout(() => setAnimStage('flap'), 80);
    const t2 = window.setTimeout(() => setAnimStage('open'), 360);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [item.id, startInEdit]);

  const styleId = (item.envelope_style ?? 'love') as EnvelopeStyleId;
  const paperBg = item.letter_paper_color ?? '#fffdfc';
  const isHand = item.font === 'hand';

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImg(true);
    try {
      const oldId = item.image_id;
      const uploaded = await onUploadImage(file);
      onPatch({ image: uploaded.url, image_id: uploaded.id });
      if (oldId && oldId !== uploaded.id) {
        onRemoveImage(oldId);
      }
    } finally {
      setUploadingImg(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-xl border-2 border-border bg-[#faf7f2] p-5 shadow-[6px_6px_0_var(--border)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-3">
          <div className="flex items-center gap-2">
            <MailOpen className="size-4 text-pink-strong" />
            <span className="text-sm font-extrabold text-foreground">
              {editing ? 'Viết / chỉnh sửa thư' : 'Đọc thư'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border-2 border-border bg-white px-2.5 py-1 text-xs font-bold hover:bg-primary"
            >
              <Pencil className="size-3.5" />
              {editing ? 'Xem bản đọc thư' : 'Viết / Sửa thư'}
            </button>
            <button
              type="button"
              onClick={() => {
                onPatch({ letter_sealed: true });
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border-2 border-border bg-pink px-2.5 py-1 text-xs font-bold text-[#2d2540] hover:opacity-90"
            >
              <Lock className="size-3.5" />
              Niêm phong & Đóng
            </button>
            <button
              type="button"
              onClick={onClose}
              className="grid size-7 place-items-center rounded-md border-2 border-border bg-white hover:bg-muted"
              aria-label="Đóng"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>

        {editing ? (
          <div className="max-h-[75vh] space-y-3 overflow-y-auto pr-1 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">Lời chào</label>
                <input
                  type="text"
                  maxLength={100}
                  value={item.title}
                  onChange={(e) => onPatch({ title: e.target.value })}
                  placeholder="Gửi cô Linh,"
                  className="w-full rounded border-2 border-border bg-white px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold">Chữ ký cuối thư</label>
                <input
                  type="text"
                  maxLength={80}
                  value={item.date}
                  onChange={(e) => onPatch({ date: e.target.value })}
                  placeholder="Thương mến ♡"
                  className="w-full rounded border-2 border-border bg-white px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block font-bold">Nội dung bức thư</label>
              <textarea
                rows={6}
                maxLength={2000}
                value={item.text}
                onChange={(e) => onPatch({ text: e.target.value })}
                placeholder="Viết những lời nhắn gửi yêu thương..."
                className="w-full rounded border-2 border-border bg-white px-3 py-2 text-sm leading-relaxed"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-bold">
                  Dòng chữ mặt trước phong bì
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={item.caption}
                  onChange={(e) => onPatch({ caption: e.target.value })}
                  placeholder="With love ♡"
                  className="w-full rounded border-2 border-border bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <span className="mb-1 block font-bold">Màu giấy bên trong</span>
                <div className="flex flex-wrap gap-1.5">
                  {letterPaperColors.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => onPatch({ letter_paper_color: hex })}
                      className={`size-6 rounded-full border-2 ${
                        paperBg === hex
                          ? 'border-foreground ring-2 ring-primary'
                          : 'border-border/40'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Màu giấy ${hex}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border-2 border-dashed border-border/50 bg-white p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-bold">Ảnh kỷ niệm đính kèm trong thư</span>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={handleFileChange}
                  />
                  <button
                    type="button"
                    disabled={uploadingImg}
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded border-2 border-border bg-primary px-2.5 py-1 text-xs font-bold hover:opacity-90 disabled:opacity-60"
                  >
                    {uploadingImg ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="size-3.5" />
                    )}
                    {item.image ? 'Đổi ảnh' : 'Thêm ảnh vào thư'}
                  </button>
                  {item.image && (
                    <button
                      type="button"
                      onClick={() => {
                        const oldId = item.image_id;
                        onPatch({ image: '', image_id: null });
                        if (oldId) onRemoveImage(oldId);
                      }}
                      className="inline-flex items-center gap-1 rounded border-2 border-border bg-[#ffe5ea] px-2 py-1 text-xs font-bold text-[#b81d38]"
                    >
                      <Trash2 className="size-3.5" />
                      Xóa ảnh
                    </button>
                  )}
                </div>
              </div>
              {item.image && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={item.image}
                  alt="Ảnh trong thư"
                  className="max-h-44 rounded border border-border object-contain"
                />
              )}
            </div>
          </div>
        ) : (
          <div className="relative flex flex-col items-center overflow-hidden pt-2">
            {/* Sliding letter sheet */}
            <div
              className="relative z-10 w-full max-w-[460px] rounded-md border-2 border-border p-6 shadow-md transition-all duration-500 ease-out"
              style={{
                backgroundColor: paperBg,
                backgroundImage:
                  'repeating-linear-gradient(transparent, transparent 29px, rgba(45,37,64,0.12) 29px, rgba(45,37,64,0.12) 30px)',
                backgroundPositionY: '20px',
                transform:
                  animStage === 'open'
                    ? 'translateY(0px) scale(1)'
                    : animStage === 'flap'
                      ? 'translateY(42px) scale(0.95)'
                      : 'translateY(130px) scale(0.88)',
                opacity: animStage === 'closed' ? 0 : 1,
              }}
            >
              {/* Decorative heart corner */}
              <svg
                viewBox="0 0 36 32"
                className="pointer-events-none absolute -top-3 right-5 h-8 w-9"
                aria-hidden="true"
              >
                <path
                  d="M18 30 C6 22 2 14 4 7 C6 1 14 1 18 7 C22 1 30 1 32 7 C34 14 30 22 18 30 Z"
                  fill="#d88bc1"
                />
              </svg>

              <div
                className={`space-y-4 text-[#2d2540] ${
                  isHand ? 'font-hand text-[20px]' : 'text-[15px]'
                }`}
                style={{ lineHeight: '30px' }}
              >
                {item.title && (
                  <div className="font-bold italic">{item.title}</div>
                )}
                <div className="min-h-[120px] whitespace-pre-wrap">
                  {item.text || 'Chưa có nội dung thư. Bấm "Viết / Sửa thư" để soạn nội dung.'}
                </div>

                {item.image && (
                  <div className="pt-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image}
                      alt="Ảnh kỷ niệm trong thư"
                      className="mx-auto max-h-52 rounded border-2 border-border bg-white p-1.5 shadow-sm object-contain"
                    />
                  </div>
                )}

                {item.date && (
                  <div className="pt-2 text-right font-semibold italic">
                    {item.date}
                  </div>
                )}
              </div>
            </div>

            {/* Envelope pocket at bottom */}
            <div
              className="relative -mt-6 w-full max-w-[490px] overflow-hidden rounded-b-lg border-2 border-border"
              style={{
                backgroundColor: item.color || '#f3d1e4',
                height: 92,
              }}
            >
              <svg
                viewBox="0 0 490 92"
                className="h-full w-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M0 0 L245 64 L490 0 L490 92 L0 92 Z"
                  fill="rgba(255,255,255,0.16)"
                  stroke="#2d2540"
                  strokeWidth="2.5"
                />
                <path
                  d="M0 92 L245 28 L490 92"
                  fill={item.color || '#f3d1e4'}
                  stroke="#2d2540"
                  strokeWidth="2.5"
                />
              </svg>
              {item.caption && (
                <div
                  className={`pointer-events-none absolute inset-x-0 bottom-2 text-center font-hand text-sm italic ${
                    styleId === 'secret' ? 'text-white' : 'text-[#734b65]'
                  }`}
                >
                  {item.caption}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
