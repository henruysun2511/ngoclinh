'use client';

import { clamp, type BoardItem } from '../lib/board';

export function getStringYAt(str: BoardItem, cx: number): number {
  const sag =
    str.string_curve === 'straight'
      ? 0
      : Math.min(44, Math.max(16, str.h - 26));
  const t = clamp((cx - str.x) / Math.max(1, str.w), 0, 1);
  return str.y + 18 + 2 * t * (1 - t) * sag;
}

function pointOnCurve(
  t: number,
  startX: number,
  endX: number,
  w: number,
  baseY: number,
  ctrlY: number,
) {
  const x =
    (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * (w / 2) + t * t * endX;
  const y =
    (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * ctrlY + t * t * baseY;
  const dx = 2 * (1 - t) * (w / 2 - startX) + 2 * t * (endX - w / 2);
  const dy = 2 * (1 - t) * (ctrlY - baseY) + 2 * t * (baseY - ctrlY);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angle };
}

export function StringCardContent({ entry }: { entry: BoardItem }) {
  const w = Math.max(145, entry.w);
  const h = Math.max(36, entry.h);
  const sag =
    entry.string_curve === 'straight'
      ? 0
      : Math.min(44, Math.max(16, h - 26));
  const startX = 16;
  const endX = w - 16;
  const baseY = 18;
  const ctrlY = baseY + sag * 2;
  const d =
    sag === 0
      ? `M ${startX} ${baseY} L ${endX} ${baseY}`
      : `M ${startX} ${baseY} Q ${w / 2} ${ctrlY} ${endX} ${baseY}`;
  const shadowD =
    sag === 0
      ? `M ${startX} ${baseY + 5} L ${endX} ${baseY + 5}`
      : `M ${startX} ${baseY + 5} Q ${w / 2} ${ctrlY + 5} ${endX} ${baseY + 5}`;
  const style = entry.string_style ?? 'rope';
  const ribbonColor = entry.attColor || '#e88ec6';
  const itemCount = Math.max(6, Math.min(14, Math.floor(w / 46)));
  const flagPalette = ['#f6c964', '#e88ec6', '#69dfe1', '#d6eee0'];

  const renderEndAnchor = (cx: number) => {
    if (style === 'ribbon') {
      return (
        <g transform={`translate(${cx}, ${baseY})`}>
          <path
            d="M0 0 C-10 -8 -14 2 -4 4 C-12 8 -6 14 0 5 C6 14 12 8 4 4 C14 2 10 -8 0 0 Z"
            fill={ribbonColor}
            stroke="#2d2540"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="1"
            r="3"
            fill={ribbonColor}
            stroke="#2d2540"
            strokeWidth="1.4"
          />
        </g>
      );
    }
    return (
      <g transform={`translate(${cx}, ${baseY})`}>
        <circle cx="1.5" cy="2" r="6" fill="#2d254025" />
        <circle
          cx="0"
          cy="0"
          r="6"
          fill="#d9a46b"
          stroke="#2d2540"
          strokeWidth="1.5"
        />
        <circle cx="-1.5" cy="-1.5" r="2" fill="#fff5e0" opacity="0.7" />
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`led-glow-${entry.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7a8" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f6c964" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f6c964" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d={shadowD}
        fill="none"
        stroke="#2d25401c"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {style === 'rope' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#3f2f42"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#b8844c"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#e8c796"
            strokeWidth="2.8"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#8a5d2e"
            strokeWidth="1.4"
            strokeDasharray="2 8"
            strokeLinecap="round"
          />
        </>
      )}

      {style === 'ribbon' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#2d2540"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke={ribbonColor}
            strokeWidth="7.2"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#ffffff99"
            strokeWidth="1.6"
            strokeDasharray="10 6"
            strokeLinecap="round"
          />
        </>
      )}

      {style === 'led' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#2d2540"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: bx, y: by } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            return (
              <g key={idx}>
                <circle
                  cx={bx}
                  cy={by + 11}
                  r="13"
                  fill={`url(#led-glow-${entry.id})`}
                />
                <rect
                  x={bx - 2.5}
                  y={by + 1}
                  width="5"
                  height="4.5"
                  rx="1"
                  fill="#5d566e"
                  stroke="#2d2540"
                  strokeWidth="1"
                />
                <ellipse
                  cx={bx}
                  cy={by + 10}
                  rx="4.2"
                  ry="5.2"
                  fill="#fff9c4"
                  stroke="#2d2540"
                  strokeWidth="1.2"
                />
                <circle cx={bx - 1.2} cy={by + 8.5} r="1.2" fill="#ffffff" />
              </g>
            );
          })}
        </>
      )}

      {style === 'bunting' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#2d2540"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: fx, y: fy, angle } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            const flagColor = flagPalette[idx % flagPalette.length];
            return (
              <g
                key={idx}
                transform={`translate(${fx}, ${fy}) rotate(${angle})`}
              >
                <polygon
                  points="-10,1 10,1 0,20"
                  fill={flagColor}
                  stroke="#2d2540"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </>
      )}

      {style === 'vine' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#3f6e58"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: lx, y: ly, angle } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            const flip = idx % 2 === 0 ? 1 : -1;
            const leafFill = idx % 2 === 0 ? '#76bdab' : '#9ad8c6';
            return (
              <g
                key={idx}
                transform={`translate(${lx}, ${ly}) rotate(${angle + flip * 32})`}
              >
                <path
                  d={`M0 0 C6 ${flip * 2} 11 ${flip * 10} 0 ${flip * 15} C-7 ${flip * 10} -5 ${flip * 3} 0 0 Z`}
                  fill={leafFill}
                  stroke="#2d2540"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}
        </>
      )}

      {style === 'hearts' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#c9468f"
            strokeWidth="2.4"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: hx, y: hy } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            const heartFill = idx % 2 === 0 ? '#e88ec6' : '#fbd3e8';
            return (
              <g key={idx} transform={`translate(${hx}, ${hy + 1})`}>
                <line
                  x1="0"
                  y1="-1"
                  x2="0"
                  y2="4"
                  stroke="#2d2540"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 15 C-7 10 -8 4 -4 3 C-2 2.5 0 4 0 5.5 C0 4 2 2.5 4 3 C8 4 7 10 0 15 Z"
                  fill={heartFill}
                  stroke="#2d2540"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </>
      )}

      {renderEndAnchor(startX)}
      {renderEndAnchor(endX)}
    </svg>
  );
}
