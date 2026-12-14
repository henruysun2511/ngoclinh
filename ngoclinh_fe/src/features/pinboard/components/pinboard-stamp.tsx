import type { StampId } from '../lib/board';

interface StampVisualSpec {
  paper: string;
  skyTop: string;
  skyBottom: string;
  accent: string;
  secondary: string;
  code: string;
  label: string;
  motif:
    | 'mountain'
    | 'plane'
    | 'flower'
    | 'cat'
    | 'coffee'
    | 'star'
    | 'moon'
    | 'rainbow'
    | 'pencil'
    | 'book'
    | 'heart'
    | 'sun'
    | 'wave'
    | 'lighthouse'
    | 'camera'
    | 'music'
    | 'crown'
    | 'grad'
    | 'clover'
    | 'leaf'
    | 'cake'
    | 'butterfly'
    | 'tram'
    | 'owl';
}

const STAMP_SPECS: Record<StampId, StampVisualSpec> = {
  love_mail: {
    paper: '#fdf9ef',
    skyTop: '#cfe2f3',
    skyBottom: '#fce4d6',
    accent: '#6a96a3',
    secondary: '#f6d57a',
    code: '5000đ',
    label: 'DU LỊCH',
    motif: 'mountain',
  },
  air_post: {
    paper: '#fffdf9',
    skyTop: '#d7eaf8',
    skyBottom: '#f2f7fc',
    accent: '#5b8ec9',
    secondary: '#e66771',
    code: 'AIR',
    label: 'AIR MAIL',
    motif: 'plane',
  },
  cherry_blossom: {
    paper: '#fdf8f3',
    skyTop: '#fce8ef',
    skyBottom: '#fff7fa',
    accent: '#f09ebb',
    secondary: '#f6c964',
    code: '3000đ',
    label: 'VIỆT NAM',
    motif: 'flower',
  },
  sakura_cat: {
    paper: '#fff9f4',
    skyTop: '#fbe7f3',
    skyBottom: '#fff8fb',
    accent: '#f5cf78',
    secondary: '#e88ec6',
    code: '2000đ',
    label: 'MÈO XUÂN',
    motif: 'cat',
  },
  coffee_time: {
    paper: '#fbf5ea',
    skyTop: '#eddcc5',
    skyBottom: '#faf3e8',
    accent: '#9c6f52',
    secondary: '#e7b575',
    code: '2500đ',
    label: 'CÀ PHÊ',
    motif: 'coffee',
  },
  starry_night: {
    paper: '#f7f5fb',
    skyTop: '#3e3559',
    skyBottom: '#6a5b94',
    accent: '#f7d577',
    secondary: '#8ae3e6',
    code: '9000đ',
    label: 'ĐÊM SAO',
    motif: 'star',
  },
  moon_phase: {
    paper: '#f8f6fc',
    skyTop: '#4c426b',
    skyBottom: '#7e6ea8',
    accent: '#fae08a',
    secondary: '#f2a8d4',
    code: '3000đ',
    label: 'TRĂNG ĐÊM',
    motif: 'moon',
  },
  rainbow_day: {
    paper: '#fffefb',
    skyTop: '#d8f1fa',
    skyBottom: '#f7fcff',
    accent: '#eb96c7',
    secondary: '#f6cf6e',
    code: '7000đ',
    label: 'CẦU VỒNG',
    motif: 'rainbow',
  },
  study_hard: {
    paper: '#fefdf5',
    skyTop: '#d7efe2',
    skyBottom: '#eef8f2',
    accent: '#f6c964',
    secondary: '#eb9bc7',
    code: '3500đ',
    label: 'HỌC TẬP',
    motif: 'book',
  },
  book_club: {
    paper: '#f7fbf9',
    skyTop: '#d7eee7',
    skyBottom: '#f2faf7',
    accent: '#f0b6c8',
    secondary: '#76b3ad',
    code: '3500đ',
    label: 'HỌC TẬP',
    motif: 'book',
  },
  daisy_garden: {
    paper: '#fffef7',
    skyTop: '#e7f4e1',
    skyBottom: '#f8fcf5',
    accent: '#ffffff',
    secondary: '#f4c653',
    code: '1500đ',
    label: 'CÚC HỌA MI',
    motif: 'flower',
  },
  rose_letter: {
    paper: '#fff7fa',
    skyTop: '#fbdde9',
    skyBottom: '#fff5f9',
    accent: '#db7498',
    secondary: '#84a876',
    code: '2000đ',
    label: 'HOA HỒNG',
    motif: 'heart',
  },
  lavender_hill: {
    paper: '#f9f6fd',
    skyTop: '#e7dcf7',
    skyBottom: '#f6f1fc',
    accent: '#a282cc',
    secondary: '#89aa7b',
    code: '2000đ',
    label: 'OẢI HƯƠNG',
    motif: 'flower',
  },
  sunny_day: {
    paper: '#fffcf2',
    skyTop: '#d6eefb',
    skyBottom: '#fef9e7',
    accent: '#f6c964',
    secondary: '#f2a1c4',
    code: '1000đ',
    label: 'NGÀY NẮNG',
    motif: 'sun',
  },
  ocean_wave: {
    paper: '#f5fbfc',
    skyTop: '#cdecf4',
    skyBottom: '#eef9fc',
    accent: '#59a6ba',
    secondary: '#ffffff',
    code: '4000đ',
    label: 'BIỂN XANH',
    motif: 'wave',
  },
  mountain_peak: {
    paper: '#f8faf6',
    skyTop: '#d8e6dc',
    skyBottom: '#f3f7f2',
    accent: '#6b9477',
    secondary: '#f6cf73',
    code: '5000đ',
    label: 'ĐỈNH NÚI',
    motif: 'mountain',
  },
  lighthouse: {
    paper: '#f6f9fc',
    skyTop: '#d4e5f5',
    skyBottom: '#f2f7fc',
    accent: '#df6b74',
    secondary: '#f6cf73',
    code: '6000đ',
    label: 'HẢI ĐĂNG',
    motif: 'lighthouse',
  },
  vintage_camera: {
    paper: '#faf6ee',
    skyTop: '#e7d8c3',
    skyBottom: '#f7f0e4',
    accent: '#769da8',
    secondary: '#e89ec6',
    code: '1000đ',
    label: 'KỶ NIỆM',
    motif: 'camera',
  },
  music_note: {
    paper: '#fdf7fa',
    skyTop: '#f7dfee',
    skyBottom: '#fdf4f9',
    accent: '#df85bc',
    secondary: '#f6c964',
    code: '♫',
    label: 'GIAI ĐIỆU',
    motif: 'music',
  },
  heart_seal: {
    paper: '#fff9fb',
    skyTop: '#fde2ea',
    skyBottom: '#fff3f6',
    accent: '#e06d88',
    secondary: '#f7b2c4',
    code: '♡',
    label: 'TRÁI TIM',
    motif: 'heart',
  },
  golden_crown: {
    paper: '#fffdf4',
    skyTop: '#faebc2',
    skyBottom: '#fef9ea',
    accent: '#f2c152',
    secondary: '#e88ec6',
    code: 'VIP',
    label: 'XUẤT SẮC',
    motif: 'crown',
  },
  graduation_cap: {
    paper: '#f6fafb',
    skyTop: '#d7eef5',
    skyBottom: '#f2f9fc',
    accent: '#3d3454',
    secondary: '#72d5d8',
    code: '100đ',
    label: 'TỐT NGHIỆP',
    motif: 'grad',
  },
  clover_luck: {
    paper: '#f7fbf6',
    skyTop: '#dff2dc',
    skyBottom: '#f4fbf3',
    accent: '#7ec479',
    secondary: '#f6c964',
    code: 'LUCK',
    label: 'MAY MẮN',
    motif: 'clover',
  },
  autumn_leaf: {
    paper: '#fdf7f0',
    skyTop: '#f9e1cd',
    skyBottom: '#fdf3ea',
    accent: '#de6b54',
    secondary: '#f4c15e',
    code: '2000đ',
    label: 'MÙA THU',
    motif: 'leaf',
  },
  tea_party: {
    paper: '#f8fbf8',
    skyTop: '#dfefe4',
    skyBottom: '#f4faf6',
    accent: '#81b395',
    secondary: '#e89ac5',
    code: '2000đ',
    label: 'TRÀ CHIỀU',
    motif: 'coffee',
  },
  bakery_cake: {
    paper: '#fff8f6',
    skyTop: '#fde3df',
    skyBottom: '#fff5f3',
    accent: '#f09fb1',
    secondary: '#f6c964',
    code: '1500đ',
    label: 'BÁNH NGỌT',
    motif: 'cake',
  },
  butterfly: {
    paper: '#faf7fc',
    skyTop: '#ede1fa',
    skyBottom: '#f9f4fe',
    accent: '#bd94e0',
    secondary: '#f6c964',
    code: '2000đ',
    label: 'CÁNH BƯỚM',
    motif: 'butterfly',
  },
  city_tram: {
    paper: '#fbf6ec',
    skyTop: '#eadcc6',
    skyBottom: '#f7efe3',
    accent: '#8f7254',
    secondary: '#d6a46b',
    code: '1000đ',
    label: 'HÀ NỘI CỔ',
    motif: 'tram',
  },
  post_owl: {
    paper: '#f9f7f2',
    skyTop: '#e6dfd3',
    skyBottom: '#f5f1ea',
    accent: '#9e7f61',
    secondary: '#f4c868',
    code: '3000đ',
    label: 'CÚ ĐƯA THƯ',
    motif: 'owl',
  },
  thank_you: {
    paper: '#fff8fb',
    skyTop: '#fbe1ee',
    skyBottom: '#fff5f9',
    accent: '#e288ba',
    secondary: '#76d6d8',
    code: '♡',
    label: 'CẢM ƠN',
    motif: 'heart',
  },
};

function buildStampPath(): string {
  // 140 x 164 perforated postage stamp with semicircular teeth
  const x0 = 10;
  const y0 = 10;
  const x1 = 130;
  const y1 = 154;
  const step = 12;
  const r = 4;
  const parts: string[] = [`M ${x0} ${y0}`];

  for (let x = x0; x < x1; x += step) {
    const mx = Math.min(x + step, x1);
    const cx = (x + mx) / 2;
    parts.push(`L ${cx - r} ${y0} A ${r} ${r} 0 0 0 ${cx + r} ${y0} L ${mx} ${y0}`);
  }
  for (let y = y0; y < y1; y += step) {
    const my = Math.min(y + step, y1);
    const cy = (y + my) / 2;
    parts.push(`L ${x1} ${cy - r} A ${r} ${r} 0 0 0 ${x1} ${cy + r} L ${x1} ${my}`);
  }
  for (let x = x1; x > x0; x -= step) {
    const mx = Math.max(x - step, x0);
    const cx = (x + mx) / 2;
    parts.push(`L ${cx + r} ${y1} A ${r} ${r} 0 0 0 ${cx - r} ${y1} L ${mx} ${y1}`);
  }
  for (let y = y1; y > y0; y -= step) {
    const my = Math.max(y - step, y0);
    const cy = (y + my) / 2;
    parts.push(`L ${x0} ${cy + r} A ${r} ${r} 0 0 0 ${x0} ${cy - r} L ${x0} ${my}`);
  }
  parts.push('Z');
  return parts.join(' ');
}

const STAMP_OUTLINE_PATH = buildStampPath();

function renderMotif(spec: StampVisualSpec) {
  const { motif, accent, secondary } = spec;
  switch (motif) {
    case 'mountain':
      return (
        <>
          <circle cx="94" cy="48" r="11" fill={secondary} opacity="0.9" />
          <path d="M22 104 L52 62 L74 84 L96 66 L118 104 Z" fill={accent} opacity="0.85" />
          <path d="M22 106 Q56 96 90 104 T118 102 V124 H22 Z" fill="#5e93a8" opacity="0.7" />
        </>
      );
    case 'plane':
      return (
        <>
          <path d="M36 80 L104 44 L84 96 L68 80 Z" fill="#ffffff" stroke="#3c3252" strokeWidth="1.5" />
          <path d="M68 80 L104 44 L60 74 Z" fill={secondary} opacity="0.85" />
        </>
      );
    case 'flower':
      return (
        <>
          <path d="M34 114 Q64 84 98 40" stroke="#7c5b4f" strokeWidth="2.4" fill="none" />
          {[
            [86, 52, 0.95],
            [62, 74, 0.85],
            [92, 82, 0.78],
          ].map(([cx, cy, s], idx) => (
            <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-11"
                  rx="6"
                  ry="9"
                  fill={accent}
                  stroke="#704a5b"
                  strokeWidth="0.9"
                  transform={`rotate(${deg})`}
                />
              ))}
              <circle cx="0" cy="0" r="4" fill={secondary} />
            </g>
          ))}
        </>
      );
    case 'cat':
      return (
        <g transform="translate(70, 76)" stroke="#3c3252" strokeWidth="1.5">
          <path d="M-20 -6 L-24 -26 L-8 -16 H8 L24 -26 L20 -6 C24 14 14 22 0 22 C-14 22 -24 14 -20 -6 Z" fill={accent} />
          <circle cx="-7" cy="0" r="2.2" fill="#3c3252" stroke="none" />
          <circle cx="7" cy="0" r="2.2" fill="#3c3252" stroke="none" />
          <path d="M-4 7 Q0 10 4 7" fill="none" />
        </g>
      );
    case 'coffee':
      return (
        <g transform="translate(70, 80)" stroke="#3c3252" strokeWidth="1.5">
          <path d="M-19 -12 H15 V10 C15 18 7 22 -2 22 C-11 22 -19 18 -19 10 Z" fill={accent} />
          <path d="M15 -8 H22 C25 -8 25 6 15 6" fill="none" />
          <path d="M-7 -20 Q-3 -28 -7 -34 M3 -20 Q7 -28 3 -34" fill="none" stroke={secondary} />
        </g>
      );
    case 'star':
      return (
        <path
          d="M70 38 L78 58 L99 60 L83 74 L88 95 L70 84 L52 95 L57 74 L41 60 L62 58 Z"
          fill={accent}
          stroke="#3c3252"
          strokeWidth="1.5"
        />
      );
    case 'moon':
      return (
        <>
          <path d="M78 42 C58 44 46 62 52 80 C58 96 78 100 92 90 C74 92 62 78 66 60 C68 52 72 46 78 42 Z" fill={accent} />
          <circle cx="94" cy="54" r="4" fill={secondary} />
        </>
      );
    case 'rainbow':
      return (
        <>
          <path d="M36 96 A34 34 0 0 1 104 96" fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round" />
          <path d="M44 96 A26 26 0 0 1 96 96" fill="none" stroke={secondary} strokeWidth="7" strokeLinecap="round" />
          <path d="M52 96 A18 18 0 0 1 88 96" fill="none" stroke="#69dfe1" strokeWidth="7" strokeLinecap="round" />
        </>
      );
    case 'pencil':
      return (
        <g transform="translate(70, 72) rotate(-28)" stroke="#3c3252" strokeWidth="1.4">
          <rect x="-24" y="-8" width="44" height="16" rx="2" fill={accent} />
          <path d="M20 -8 L32 0 L20 8 Z" fill="#fff4d6" />
          <rect x="-30" y="-8" width="8" height="16" rx="2" fill={secondary} />
        </g>
      );
    case 'book':
      return (
        <g transform="translate(70, 82)" stroke="#3c3252" strokeWidth="1.5">
          <rect x="-28" y="0" width="56" height="16" rx="4" fill="#8bb9c4" />
          <rect x="-24" y="-14" width="52" height="15" rx="4" fill={secondary} />
          <path d="M-24 -6 H22 M-28 8 H22" stroke="#ffffff" strokeWidth="1.8" />
          <path d="M-6 -26 L-3 -20 L3 -20 L-1 -16 L1 -10 L-6 -14 L-13 -10 L-11 -16 L-15 -20 L-9 -20 Z" fill={accent} transform="translate(-14, -8) scale(0.75)" />
          <path d="M-6 -26 L-3 -20 L3 -20 L-1 -16 L1 -10 L-6 -14 L-13 -10 L-11 -16 L-15 -20 L-9 -20 Z" fill={accent} transform="translate(22, -6) scale(0.65)" />
        </g>
      );
    case 'heart':
      return (
        <path
          d="M70 98 C44 80 34 66 38 52 C42 40 58 40 70 52 C82 40 98 40 102 52 C106 66 96 80 70 98 Z"
          fill={accent}
        />
      );
    case 'sun':
      return (
        <g transform="translate(70, 72)">
          <circle cx="0" cy="0" r="18" fill={accent} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-23"
              x2="0"
              y2="-30"
              stroke={secondary}
              strokeWidth="3"
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
        </g>
      );
    case 'wave':
      return (
        <>
          <path d="M22 82 Q46 64 70 82 T118 82 V116 H22 Z" fill={accent} />
          <path d="M22 94 Q46 80 70 94 T118 94 V116 H22 Z" fill={secondary} opacity="0.55" />
        </>
      );
    case 'lighthouse':
      return (
        <g stroke="#3c3252" strokeWidth="1.4">
          <path d="M58 104 L64 54 H76 L82 104 Z" fill="#ffffff" />
          <rect x="61" y="44" width="18" height="10" fill={secondary} />
          <path d="M60 44 L70 34 L80 44 Z" fill={accent} />
        </g>
      );
    case 'camera':
      return (
        <g transform="translate(70, 74)" stroke="#3c3252" strokeWidth="1.5">
          <rect x="-26" y="-16" width="52" height="34" rx="5" fill={accent} />
          <circle cx="0" cy="1" r="11" fill="#ffffff" />
          <circle cx="0" cy="1" r="6" fill={secondary} />
        </g>
      );
    case 'music':
      return (
        <g transform="translate(70, 76)" stroke="#3c3252" strokeWidth="2">
          <path d="M-12 16 V-20 L18 -26 V10" fill="none" strokeWidth="3" />
          <circle cx="-16" cy="16" r="7" fill={accent} />
          <circle cx="14" cy="10" r="7" fill={secondary} />
        </g>
      );
    case 'crown':
      return (
        <path d="M40 90 L46 52 L60 70 L70 46 L80 70 L94 52 L100 90 Z" fill={accent} stroke="#3c3252" strokeWidth="1.5" />
      );
    case 'grad':
      return (
        <g transform="translate(70, 72)" stroke="#3c3252" strokeWidth="1.5">
          <path d="M-30 0 L0 -14 L30 0 L0 14 Z" fill={accent} />
          <path d="M-18 6 V20 C-8 26 8 26 18 20 V6" fill={secondary} />
        </g>
      );
    case 'clover':
      return (
        <g transform="translate(70, 72)">
          {[-45, 45, 135, -135].map((rot) => (
            <circle key={rot} cx="0" cy="-12" r="10" fill={accent} transform={`rotate(${rot})`} />
          ))}
          <path d="M0 10 V28" stroke="#4f7c58" strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 'leaf':
      return (
        <path
          d="M70 42 L78 62 L98 58 L86 76 L102 86 L80 90 L70 102 L60 90 L38 86 L54 76 L42 58 L62 62 Z"
          fill={accent}
        />
      );
    case 'cake':
      return (
        <g transform="translate(70, 78)" stroke="#3c3252" strokeWidth="1.4">
          <rect x="-24" y="-8" width="48" height="26" rx="4" fill={accent} />
          <path d="M-24 -8 Q-12 2 0 -8 Q12 2 24 -8" fill="#ffffff" />
          <circle cx="0" cy="-16" r="5.5" fill="#e63950" />
        </g>
      );
    case 'butterfly':
      return (
        <g transform="translate(70, 74)" stroke="#3c3252" strokeWidth="1.3">
          <ellipse cx="-14" cy="-8" rx="14" ry="11" fill={accent} />
          <ellipse cx="14" cy="-8" rx="14" ry="11" fill={accent} />
          <ellipse cx="-10" cy="10" rx="10" ry="9" fill={secondary} />
          <ellipse cx="10" cy="10" rx="10" ry="9" fill={secondary} />
          <rect x="-2.5" y="-14" width="5" height="30" rx="2.5" fill="#3c3252" />
        </g>
      );
    case 'tram':
      return (
        <g stroke="#5c4734" strokeWidth="1.3">
          <rect x="24" y="64" width="38" height="40" fill="#efe4d2" />
          <path d="M22 64 L43 44 L64 64 Z" fill={secondary} />
          <rect x="64" y="54" width="52" height="50" fill="#e6d6be" />
          <path d="M62 54 L90 38 L118 54 Z" fill={accent} />
          <rect x="36" y="78" width="12" height="26" rx="6" fill="#705842" />
          <rect x="74" y="68" width="10" height="14" fill="#705842" />
          <rect x="94" y="68" width="10" height="14" fill="#705842" />
        </g>
      );
    case 'owl':
      return (
        <g transform="translate(70, 74)" stroke="#3c3252" strokeWidth="1.4">
          <ellipse cx="0" cy="4" rx="20" ry="24" fill={accent} />
          <circle cx="-8" cy="-4" r="6" fill="#ffffff" />
          <circle cx="8" cy="-4" r="6" fill="#ffffff" />
          <circle cx="-8" cy="-4" r="2.5" fill="#3c3252" stroke="none" />
          <circle cx="8" cy="-4" r="2.5" fill="#3c3252" stroke="none" />
          <path d="M-3 4 L0 10 L3 4 Z" fill={secondary} />
        </g>
      );
  }
}

export function StampSvg({
  kind = 'love_mail',
  caption,
  className = 'w-full h-full block',
}: {
  kind?: StampId;
  caption?: string;
  className?: string;
}) {
  const spec = STAMP_SPECS[kind] ?? STAMP_SPECS.love_mail;
  const gradId = `stamp-grad-${kind}`;
  const isDarkSky = spec.skyTop === '#3e3559' || spec.skyTop === '#4c426b';
  const titleText = caption?.trim()
    ? caption.trim().slice(0, 14).toUpperCase()
    : spec.label;

  return (
    <svg
      viewBox="0 0 140 164"
      className={className}
      style={{ filter: 'drop-shadow(1px 2px 3px rgba(45,37,64,0.18))' }}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={spec.skyTop} />
          <stop offset="100%" stopColor={spec.skyBottom} />
        </linearGradient>
      </defs>

      {/* Authentic scalloped perforated stamp body */}
      <path
        d={STAMP_OUTLINE_PATH}
        fill={spec.paper}
        stroke="#2d2540"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Inner artwork frame */}
      <rect
        x="21"
        y="22"
        width="98"
        height="118"
        rx="2"
        fill={`url(#${gradId})`}
        stroke="rgba(45,37,64,0.3)"
        strokeWidth="1.2"
      />

      {renderMotif(spec)}

      {/* Label & price inside frame */}
      <text
        x="70"
        y="124"
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="900"
        letterSpacing="0.5"
        fill={isDarkSky ? '#ffffff' : '#2d2540'}
      >
        {titleText}
      </text>
      <text
        x="70"
        y="135"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="700"
        fill={isDarkSky ? '#f6cf73' : '#5d566e'}
      >
        {spec.code}
      </text>

      {/* Delicate wavy postmark lines */}
      <g opacity="0.45" stroke="#c96f7b" fill="none" strokeWidth="1.4" strokeLinecap="round">
        <path d="M96 86 Q106 81 116 86 T132 86" />
        <path d="M96 94 Q106 89 116 94 T132 94" />
        <path d="M96 102 Q106 97 116 102 T132 102" />
      </g>
    </svg>
  );
}
