import type { BoardStroke } from '../lib/board';

export type DrawTool =
  | 'select'
  | 'pen'
  | 'highlighter'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'eraser';

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    return `M ${pts[0].x} ${pts[0].y} L ${pts[0].x + 0.1} ${pts[0].y}`;
  }
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i += 1) {
    d += ` L ${pts[i].x} ${pts[i].y}`;
  }
  return d;
}

export function isPointNearStroke(
  stroke: BoardStroke,
  pt: { x: number; y: number },
  threshold = 14,
): boolean {
  const pts = stroke.points;
  if (pts.length === 0) return false;
  if (stroke.tool === 'rect') {
    const x0 = Math.min(pts[0].x, pts[pts.length - 1].x) - threshold;
    const x1 = Math.max(pts[0].x, pts[pts.length - 1].x) + threshold;
    const y0 = Math.min(pts[0].y, pts[pts.length - 1].y) - threshold;
    const y1 = Math.max(pts[0].y, pts[pts.length - 1].y) + threshold;
    return pt.x >= x0 && pt.x <= x1 && pt.y >= y0 && pt.y <= y1;
  }
  if (stroke.tool === 'circle') {
    const cx = (pts[0].x + pts[pts.length - 1].x) / 2;
    const cy = (pts[0].y + pts[pts.length - 1].y) / 2;
    const rx =
      Math.max(10, Math.abs(pts[pts.length - 1].x - pts[0].x) / 2) + threshold;
    const ry =
      Math.max(10, Math.abs(pts[pts.length - 1].y - pts[0].y) / 2) + threshold;
    return (
      ((pt.x - cx) * (pt.x - cx)) / (rx * rx) +
        ((pt.y - cy) * (pt.y - cy)) / (ry * ry) <=
      1
    );
  }
  if (stroke.tool === 'arrow') {
    const p0 = pts[0];
    const p1 = pts[pts.length - 1];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(pt.x - p0.x, pt.y - p0.y) <= threshold;
    const t = Math.max(
      0,
      Math.min(1, ((pt.x - p0.x) * dx + (pt.y - p0.y) * dy) / lenSq),
    );
    const projX = p0.x + t * dx;
    const projY = p0.y + t * dy;
    return Math.hypot(pt.x - projX, pt.y - projY) <= threshold;
  }
  return pts.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) <= threshold);
}

export const hitTestStroke = isPointNearStroke;

export function renderStrokeElement(stroke: BoardStroke) {
  const pts = stroke.points;
  if (pts.length === 0) return null;
  const p0 = pts[0];
  const p1 = pts[pts.length - 1];

  if (stroke.tool === 'pen' || stroke.tool === 'highlighter') {
    const isHi = stroke.tool === 'highlighter';
    return (
      <path
        key={stroke.id}
        d={pointsToSvgPath(pts)}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={isHi ? 0.42 : 1}
        style={isHi ? { mixBlendMode: 'multiply' } : undefined}
      />
    );
  }

  if (stroke.tool === 'arrow') {
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const headLen = Math.max(12, stroke.width * 3.2);
    const ax1 = p1.x - headLen * Math.cos(angle - Math.PI / 6);
    const ay1 = p1.y - headLen * Math.sin(angle - Math.PI / 6);
    const ax2 = p1.x - headLen * Math.cos(angle + Math.PI / 6);
    const ay2 = p1.y - headLen * Math.sin(angle + Math.PI / 6);
    return (
      <g
        key={stroke.id}
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} />
        <path d={`M ${ax1} ${ay1} L ${p1.x} ${p1.y} L ${ax2} ${ay2}`} />
      </g>
    );
  }

  if (stroke.tool === 'rect') {
    return (
      <rect
        key={stroke.id}
        x={Math.min(p0.x, p1.x)}
        y={Math.min(p0.y, p1.y)}
        width={Math.max(2, Math.abs(p1.x - p0.x))}
        height={Math.max(2, Math.abs(p1.y - p0.y))}
        rx="8"
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.width}
      />
    );
  }

  return (
    <ellipse
      key={stroke.id}
      cx={(p0.x + p1.x) / 2}
      cy={(p0.y + p1.y) / 2}
      rx={Math.max(2, Math.abs(p1.x - p0.x) / 2)}
      ry={Math.max(2, Math.abs(p1.y - p0.y) / 2)}
      fill="none"
      stroke={stroke.color}
      strokeWidth={stroke.width}
    />
  );
}
