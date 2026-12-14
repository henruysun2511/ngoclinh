'use client';

import { Trash2, X } from 'lucide-react';
import {
  connectionColors,
  connectionStyles,
  type BoardConnection,
  type BoardItem,
  type ConnectionStyleId,
} from '../lib/board';

export function getItemPinAnchor(item: BoardItem): { x: number; y: number } {
  const cx = item.x + item.w / 2;
  const cy = item.y + item.h / 2;
  const localX = 0;
  const localY = -item.h / 2 + 10;
  const rad = (item.rot * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: cx + localX * cos - localY * sin,
    y: cy + localX * sin + localY * cos,
  };
}

function getBezierPoint(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  t: number,
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
    y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y,
  };
}

export function PinboardConnectionsLayer({
  width,
  height,
  items,
  connections,
  selectedId,
  onSelect,
  onDelete,
}: {
  width: number;
  height: number;
  items: BoardItem[];
  connections: BoardConnection[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  if (!connections.length) return null;

  const itemMap = new Map(items.map((item) => [item.id, item]));

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none absolute inset-0 z-[15] h-full w-full overflow-visible"
    >
      <defs>
        {connections
          .filter((c) => c.style === 'arrow')
          .map((c) => (
            <marker
              key={`arrow-${c.id}`}
              id={`conn-arrow-${c.id}`}
              viewBox="0 0 12 12"
              refX="10"
              refY="6"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path
                d="M 1 1 L 11 6 L 1 11 z"
                fill={c.color}
                stroke="#2d2540"
                strokeWidth="1"
              />
            </marker>
          ))}
      </defs>

      {connections.map((conn) => {
        const fromItem = itemMap.get(conn.from_id);
        const toItem = itemMap.get(conn.to_id);
        if (!fromItem || !toItem) return null;

        const p0 = getItemPinAnchor(fromItem);
        const p2 = getItemPinAnchor(toItem);
        const p1 = {
          x: (p0.x + p2.x) / 2,
          y: (p0.y + p2.y) / 2 + conn.curve,
        };
        const d = `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`;
        const mid = getBezierPoint(p0, p1, p2, 0.5);
        const isSelected = conn.id === selectedId;
        const dist = Math.hypot(p2.x - p0.x, p2.y - p0.y);
        const ledCount = Math.max(4, Math.min(18, Math.floor(dist / 36)));

        return (
          <g key={conn.id} className="pointer-events-auto">
            {/* Soft shadow under string */}
            <path
              d={d}
              fill="none"
              stroke="rgba(45,37,64,0.22)"
              strokeWidth={conn.width + 2}
              strokeLinecap="round"
              transform="translate(1.5, 3)"
            />

            {/* Selected highlight halo */}
            {isSelected && (
              <path
                d={d}
                fill="none"
                stroke="#f6c964"
                strokeWidth={conn.width + 7}
                strokeLinecap="round"
                opacity={0.75}
              />
            )}

            {/* Main style rendering */}
            {conn.style === 'classic_red' && (
              <path
                d={d}
                fill="none"
                stroke={conn.color}
                strokeWidth={conn.width}
                strokeLinecap="round"
              />
            )}

            {conn.style === 'pastel_yarn' && (
              <>
                <path
                  d={d}
                  fill="none"
                  stroke={conn.color}
                  strokeWidth={conn.width + 2}
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(255,255,255,0.45)"
                  strokeWidth={Math.max(1, conn.width * 0.5)}
                  strokeDasharray="2 5"
                  strokeLinecap="round"
                />
              </>
            )}

            {conn.style === 'vintage_rope' && (
              <>
                <path
                  d={d}
                  fill="none"
                  stroke={conn.color}
                  strokeWidth={conn.width + 2.5}
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(45,37,64,0.35)"
                  strokeWidth={conn.width + 1}
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                />
              </>
            )}

            {conn.style === 'ribbon' && (
              <>
                <path
                  d={d}
                  fill="none"
                  stroke={conn.color}
                  strokeWidth={conn.width + 5}
                  strokeLinecap="round"
                />
                <path
                  d={d}
                  fill="none"
                  stroke="rgba(255,255,255,0.4)"
                  strokeWidth={Math.max(1.5, conn.width * 0.7)}
                  strokeLinecap="round"
                />
              </>
            )}

            {conn.style === 'dashed' && (
              <path
                d={d}
                fill="none"
                stroke={conn.color}
                strokeWidth={conn.width}
                strokeDasharray="9 7"
                strokeLinecap="round"
              />
            )}

            {conn.style === 'led' && (
              <>
                <path
                  d={d}
                  fill="none"
                  stroke="#3b334f"
                  strokeWidth={Math.max(2, conn.width * 0.75)}
                  strokeLinecap="round"
                />
                {Array.from({ length: ledCount }, (_, idx) => {
                  const t = (idx + 1) / (ledCount + 1);
                  const pt = getBezierPoint(p0, p1, p2, t);
                  const bulbColors = ['#fff3a6', '#ffd1e8', '#a6f4f5', conn.color];
                  const bulbFill = bulbColors[idx % bulbColors.length];
                  return (
                    <g key={idx}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={6.5}
                        fill={bulbFill}
                        opacity={0.35}
                      />
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={3.5}
                        fill={bulbFill}
                        stroke="#2d2540"
                        strokeWidth={1.2}
                      />
                    </g>
                  );
                })}
              </>
            )}

            {conn.style === 'arrow' && (
              <path
                d={d}
                fill="none"
                stroke={conn.color}
                strokeWidth={conn.width}
                strokeLinecap="round"
                markerEnd={`url(#conn-arrow-${conn.id})`}
              />
            )}

            {/* Pushpins at both ends */}
            <circle
              cx={p0.x}
              cy={p0.y}
              r={4.5}
              fill={conn.color}
              stroke="#2d2540"
              strokeWidth={1.6}
            />
            <circle
              cx={p2.x}
              cy={p2.y}
              r={4.5}
              fill={conn.color}
              stroke="#2d2540"
              strokeWidth={1.6}
            />

            {/* Optional label pill at curve midpoint */}
            {conn.label && conn.label.trim() !== '' && (
              <g
                transform={`translate(${mid.x}, ${mid.y})`}
                className="cursor-pointer"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(conn.id);
                }}
              >
                <rect
                  x={-Math.min(110, Math.max(42, conn.label.length * 4.2 + 14))}
                  y={-12}
                  width={Math.min(220, Math.max(84, conn.label.length * 8.4 + 28))}
                  height={24}
                  rx={12}
                  fill="#ffffff"
                  stroke="#2d2540"
                  strokeWidth={1.8}
                />
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#2d2540"
                >
                  {conn.label.length > 26
                    ? `${conn.label.slice(0, 25)}…`
                    : conn.label}
                </text>
              </g>
            )}

            {/* Wide transparent click target */}
            <path
              d={d}
              fill="none"
              stroke="transparent"
              strokeWidth={18}
              className="cursor-pointer"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(conn.id);
              }}
            />

            {/* Quick delete button at midpoint when selected */}
            {isSelected && onDelete && (
              <g
                transform={`translate(${mid.x}, ${mid.y + (conn.label?.trim() ? 22 : 0)})`}
                className="cursor-pointer"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(conn.id);
                }}
              >
                <circle
                  cx={0}
                  cy={0}
                  r={11}
                  fill="#ffe5ea"
                  stroke="#2d2540"
                  strokeWidth={1.8}
                />
                <path
                  d="M-3.5 -3.5 L3.5 3.5 M3.5 -3.5 L-3.5 3.5"
                  stroke="#b81d38"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function ConnectionInspector({
  connection,
  onChange,
  onDelete,
  onClose,
}: {
  connection: BoardConnection;
  onChange: (patch: Partial<BoardConnection>) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  return (
    <aside
      className="inspector open"
      aria-label="Chỉnh sửa dây liên kết"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="mb-3 flex items-center justify-between border-b-2 border-border pb-2">
        <span className="text-xs font-extrabold uppercase tracking-wide text-foreground">
          Dây liên kết
        </span>
        <button
          type="button"
          onClick={onClose}
          className="grid size-7 place-items-center rounded border border-border bg-card hover:bg-muted"
          aria-label="Đóng"
        >
          <X className="size-3.5" />
        </button>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label className="mb-1 block font-bold text-foreground">
            Kiểu dây
          </label>
          <select
            value={connection.style}
            onChange={(e) =>
              onChange({ style: e.target.value as ConnectionStyleId })
            }
            className="w-full rounded border-2 border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-foreground"
          >
            {(
              Object.entries(connectionStyles) as [ConnectionStyleId, string][]
            ).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1 block font-bold text-foreground">Màu dây</span>
          <div className="flex flex-wrap gap-1.5">
            {connectionColors.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Chọn màu ${hex}`}
                onClick={() => onChange({ color: hex })}
                className={`size-6 rounded-full border-2 transition-transform ${
                  connection.color === hex
                    ? 'scale-110 border-foreground ring-2 ring-primary'
                    : 'border-border/50 hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between font-bold text-foreground">
            <span>Độ dày</span>
            <span>{connection.width}px</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={connection.width}
            onChange={(e) => onChange({ width: Number(e.target.value) })}
            className="w-full accent-[#2d2540]"
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between font-bold text-foreground">
            <span>Độ cong</span>
            <button
              type="button"
              onClick={() => onChange({ curve: 0 })}
              className="rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-bold hover:bg-primary"
            >
              Thẳng ({connection.curve})
            </button>
          </div>
          <input
            type="range"
            min={-150}
            max={150}
            step={4}
            value={connection.curve}
            onChange={(e) => onChange({ curve: Number(e.target.value) })}
            className="w-full accent-[#2d2540]"
          />
        </div>

        <div>
          <label
            htmlFor="conn-label-input"
            className="mb-1 block font-bold text-foreground"
          >
            Nhãn liên kết
          </label>
          <input
            id="conn-label-input"
            type="text"
            maxLength={120}
            value={connection.label ?? ''}
            onChange={(e) => onChange({ label: e.target.value })}
            placeholder="Ví dụ: Liên quan, Cần ôn..."
            className="w-full rounded border-2 border-border bg-white px-2.5 py-1.5 text-xs text-foreground"
          />
        </div>

        <button
          type="button"
          onClick={onDelete}
          className="flex w-full items-center justify-center gap-1.5 rounded border-2 border-border bg-[#ffe5ea] px-3 py-2 text-xs font-extrabold text-[#b81d38] hover:bg-[#ffd0d9]"
        >
          <Trash2 className="size-3.5" />
          Xóa liên kết
        </button>
      </div>
    </aside>
  );
}
