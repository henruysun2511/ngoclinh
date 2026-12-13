'use client';

import { describeDonutArc } from '../utils/reports.utils';

import { formatVnd } from '@/features/students/components/student-status-badge';

export interface StackedSeriesPoint {
  label: string;
  taught: number;
  absent: number;
  cancelled: number;
}

export interface GroupedSeriesPoint {
  label: string;
  first: number;
  second: number;
}

export interface LineSeriesPoint {
  label: string;
  value: number;
}

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

export interface DebtBarItem {
  label: string;
  totalDue: number;
  paid: number;
  balance: number;
  isOverdue: boolean;
}

export function StackedBarChart({
  data,
}: {
  data: StackedSeriesPoint[];
}) {
  if (!data.length) return null;
  const maxTotal = Math.max(
    1,
    ...data.map((d) => d.taught + d.absent + d.cancelled),
  );

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-mint" />
          Đã dạy
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-pink" />
          Nghỉ học
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-[#e7e2e9]" />
          Đã hủy
        </span>
      </div>

      <div className="flex h-[190px] items-end gap-3 border-b-2 border-border px-2 pt-4">
        {data.map((d) => {
          const total = d.taught + d.absent + d.cancelled;
          const totalPct = (total / maxTotal) * 100;
          const taughtPct = total > 0 ? (d.taught / total) * 100 : 0;
          const absentPct = total > 0 ? (d.absent / total) * 100 : 0;
          const cancelPct = total > 0 ? (d.cancelled / total) * 100 : 0;

          return (
            <div
              key={d.label}
              className="flex h-full flex-1 min-w-0 flex-col items-center justify-end"
              title={`${d.label}: ${d.taught} dạy, ${d.absent} nghỉ, ${d.cancelled} hủy`}
            >
              <span className="mb-1 text-[10px] font-bold text-muted-foreground">
                {total}
              </span>
              <div
                className="flex w-full max-w-[44px] flex-col-reverse overflow-hidden border-2 border-border bg-white"
                style={{ height: `${Math.max(total > 0 ? 10 : 0, totalPct)}%` }}
              >
                {d.taught > 0 && (
                  <div
                    className="w-full bg-mint"
                    style={{ height: `${taughtPct}%` }}
                  />
                )}
                {d.absent > 0 && (
                  <div
                    className="w-full border-t border-border bg-pink"
                    style={{ height: `${absentPct}%` }}
                  />
                )}
                {d.cancelled > 0 && (
                  <div
                    className="w-full border-t border-border bg-[#e7e2e9]"
                    style={{ height: `${cancelPct}%` }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex gap-3 px-2 text-center text-[11px] font-bold text-muted-foreground">
        {data.map((d) => (
          <div key={d.label} className="flex-1 min-w-0 truncate">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function GroupedBarChart({
  data,
  firstLabel,
  secondLabel,
}: {
  data: GroupedSeriesPoint[];
  firstLabel: string;
  secondLabel: string;
}) {
  if (!data.length) return null;
  const maxVal = Math.max(1, ...data.flatMap((d) => [d.first, d.second]));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-primary" />
          {firstLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-mint" />
          {secondLabel}
        </span>
      </div>

      <div className="flex h-[190px] items-end gap-3 border-b-2 border-border px-2 pt-4">
        {data.map((d) => (
          <div
            key={d.label}
            className="flex h-full flex-1 min-w-0 items-end justify-center gap-1"
            title={`${d.label}: ${firstLabel} ${formatVnd(d.first)} · ${secondLabel} ${formatVnd(d.second)}`}
          >
            <div
              className="w-1/2 max-w-[24px] border-2 border-b-0 border-border bg-primary"
              style={{
                height: `${d.first > 0 ? Math.max(8, (d.first / maxVal) * 100) : 0}%`,
              }}
            />
            <div
              className="w-1/2 max-w-[24px] border-2 border-b-0 border-border bg-mint"
              style={{
                height: `${d.second > 0 ? Math.max(8, (d.second / maxVal) * 100) : 0}%`,
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex gap-3 px-2 text-center text-[11px] font-bold text-muted-foreground">
        {data.map((d) => (
          <div key={d.label} className="flex-1 min-w-0 truncate">
            {d.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AreaLineChart({
  data,
}: {
  data: LineSeriesPoint[];
}) {
  if (!data.length) return null;
  const width = 560;
  const height = 180;
  const padX = 28;
  const padY = 20;
  const maxVal = Math.max(1, ...data.map((d) => d.value));

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y =
      height - padY - (d.value / maxVal) * (height - padY * 2);
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${height - padY} L ${points[0].x.toFixed(1)} ${height - padY} Z`
      : '';

  return (
    <div className="space-y-2">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[190px] w-full overflow-visible"
        role="img"
        aria-label="Biểu đồ dòng tiền thực thu"
      >
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#2d2540"
          strokeWidth="2"
        />
        {points.length > 1 && (
          <path d={areaPath} fill="#98ece0" fillOpacity="0.45" />
        )}
        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke="#2d2540"
            strokeWidth="2.5"
          />
        )}
        {points.map((p) => (
          <g key={p.label}>
            <circle
              cx={p.x}
              cy={p.y}
              r="5"
              fill="#f9d959"
              stroke="#2d2540"
              strokeWidth="2"
            >
              <title>{`${p.label}: ${formatVnd(p.value)}`}</title>
            </circle>
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#665c7a"
            >
              {p.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function DonutChart({
  slices,
  centerLabel,
}: {
  slices: DonutSlice[];
  centerLabel: string;
}) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = 86;
  const cy = 86;
  const outerR = 74;
  const innerR = 44;

  const nonZero = slices.filter((s) => s.value > 0);
  const arcs = nonZero.reduce<
    (DonutSlice & { startAngle: number; endAngle: number })[]
  >((acc, slice) => {
    const prevEnd = acc.length ? acc[acc.length - 1].endAngle : 0;
    const sweep = total > 0 ? (slice.value / total) * 360 : 0;
    acc.push({
      ...slice,
      startAngle: prevEnd,
      endAngle: prevEnd + sweep,
    });
    return acc;
  }, []);

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative h-[176px] w-[176px] shrink-0">
        <svg viewBox="0 0 178 178" className="h-full w-full overflow-visible">
          {/* Neo-brutalism hard offset shadow */}
          <circle cx={cx + 4} cy={cy + 4} r={outerR} fill="#2d2540" />

          {/* Base ring when empty */}
          {total <= 0 && (
            <circle
              cx={cx}
              cy={cy}
              r={outerR}
              fill="#f3eff7"
              stroke="#2d2540"
              strokeWidth="2"
            />
          )}

          {/* Single 100% slice without radial seam */}
          {total > 0 && nonZero.length === 1 && (
            <circle
              cx={cx}
              cy={cy}
              r={outerR}
              fill={nonZero[0].color}
              stroke="#2d2540"
              strokeWidth="2"
            >
              <title>{`${nonZero[0].label}: ${nonZero[0].value}`}</title>
            </circle>
          )}

          {/* Multi-slice annular sectors with crisp borders */}
          {total > 0 &&
            nonZero.length > 1 &&
            arcs.map((seg) => (
              <path
                key={seg.label}
                d={describeDonutArc(
                  cx,
                  cy,
                  outerR,
                  innerR,
                  seg.startAngle,
                  seg.endAngle,
                )}
                fill={seg.color}
                stroke="#2d2540"
                strokeWidth="2"
                strokeLinejoin="round"
                className="transition-opacity hover:opacity-85"
              >
                <title>{`${seg.label}: ${seg.value}`}</title>
              </path>
            ))}

          {/* Crisp inner hole */}
          <circle
            cx={cx}
            cy={cy}
            r={innerR}
            fill="#fffdf7"
            stroke="#2d2540"
            strokeWidth="2"
          />
        </svg>

        <div
          className="pointer-events-none absolute flex flex-col items-center justify-center text-center"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-52%, -52%)',
            width: 80,
          }}
        >
          <span className="text-xl font-extrabold leading-none tabular-nums text-foreground">
            {total.toLocaleString('vi-VN')}
          </span>
          <span className="mt-1 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">
            {centerLabel}
          </span>
        </div>
      </div>

      <div className="w-full min-w-0 flex-1 space-y-2 text-xs">
        {slices.map((s) => {
          const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
          return (
            <div
              key={s.label}
              className="flex items-center justify-between gap-2 rounded-lg border-2 border-border bg-white px-2.5 py-1.5 shadow-[2px_2px_0_#2d2540]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-[3px] border-[1.5px] border-border"
                  style={{ backgroundColor: s.color }}
                />
                <span className="truncate font-bold text-foreground">
                  {s.label}
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 tabular-nums">
                <b className="font-extrabold">{s.value}</b>
                <span className="rounded border border-border bg-cream px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalDebtChart({
  items,
}: {
  items: DebtBarItem[];
}) {
  if (!items.length) return null;
  const maxDue = Math.max(1, ...items.map((i) => i.totalDue));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-mint" />
          Đã thanh toán
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-pink" />
          Còn nợ
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 border border-border bg-[#b9384d]" />
          Quá hạn
        </span>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => {
          const widthPct = (item.totalDue / maxDue) * 100;
          const paidPct =
            item.totalDue > 0 ? (item.paid / item.totalDue) * 100 : 0;
          const debtPct =
            item.totalDue > 0 ? (item.balance / item.totalDue) * 100 : 0;

          return (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-xs font-bold">
                <span>{item.label}</span>
                <span className="tabular-nums">
                  Còn nợ: {formatVnd(item.balance)} / {formatVnd(item.totalDue)}
                </span>
              </div>
              <div className="h-6 w-full border-2 border-border bg-[#faf8f5] p-0.5">
                <div
                  className="flex h-full overflow-hidden border border-border"
                  style={{ width: `${Math.max(4, widthPct)}%` }}
                >
                  {paidPct > 0 && (
                    <div
                      className="h-full bg-mint"
                      style={{ width: `${paidPct}%` }}
                      title={`Đã trả: ${formatVnd(item.paid)}`}
                    />
                  )}
                  {debtPct > 0 && (
                    <div
                      className={`h-full ${
                        item.isOverdue ? 'bg-[#b9384d]' : 'bg-pink'
                      }`}
                      style={{ width: `${debtPct}%` }}
                      title={`Còn nợ: ${formatVnd(item.balance)}`}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
