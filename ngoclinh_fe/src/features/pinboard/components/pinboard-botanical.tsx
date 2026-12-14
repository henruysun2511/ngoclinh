import type { BotanicalId, BotanicalTapeId } from '../lib/board';

function renderBotanicalTape(tape: BotanicalTapeId) {
  if (tape === 'none') return null;

  if (tape === 'washi_pink') {
    return (
      <g transform="translate(80, 146) rotate(-6)">
        <rect
          x="-34"
          y="-10"
          width="68"
          height="20"
          rx="1.5"
          fill="rgba(244, 189, 218, 0.88)"
          stroke="rgba(201, 70, 143, 0.35)"
          strokeWidth="0.9"
        />
        {[-22, -8, 6, 20].map((x) => (
          <g key={x}>
            <circle cx={x} cy="-3" r="1.8" fill="rgba(255,255,255,0.85)" />
            <circle cx={x + 5} cy="4" r="1.5" fill="rgba(255,255,255,0.75)" />
          </g>
        ))}
      </g>
    );
  }

  if (tape === 'washi_mint') {
    return (
      <g transform="translate(80, 146) rotate(5)">
        <rect
          x="-34"
          y="-10"
          width="68"
          height="20"
          rx="1.5"
          fill="rgba(167, 232, 230, 0.88)"
          stroke="rgba(79, 179, 181, 0.4)"
          strokeWidth="0.9"
        />
        {[-24, -14, -4, 6, 16, 26].map((x) => (
          <line
            key={x}
            x1={x}
            y1="-9"
            x2={x - 4}
            y2="9"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2"
          />
        ))}
      </g>
    );
  }

  if (tape === 'kraft_cross') {
    return (
      <g transform="translate(80, 146)">
        <rect
          x="-30"
          y="-8"
          width="60"
          height="16"
          rx="1.5"
          transform="rotate(-24)"
          fill="rgba(218, 196, 156, 0.85)"
          stroke="rgba(166, 142, 102, 0.45)"
          strokeWidth="0.9"
        />
        <rect
          x="-30"
          y="-8"
          width="60"
          height="16"
          rx="1.5"
          transform="rotate(24)"
          fill="rgba(232, 214, 180, 0.85)"
          stroke="rgba(166, 142, 102, 0.45)"
          strokeWidth="0.9"
        />
      </g>
    );
  }

  if (tape === 'twine_tie') {
    return (
      <g transform="translate(80, 146)">
        <path
          d="M-10 -2 H10 M-10 2 H10"
          stroke="#9c7c52"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M0 0 C-14 -14 -24 -6 -16 2 C-10 7 -4 3 0 0 C4 3 10 7 16 2 C24 -6 14 -14 0 0 Z"
          fill="none"
          stroke="#8a6c44"
          strokeWidth="2.3"
        />
        <path
          d="M0 1 L-12 22 M0 1 L12 22"
          stroke="#8a6c44"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>
    );
  }

  if (tape === 'wax_seal') {
    return (
      <g transform="translate(80, 146)">
        <path
          d="M-15 -5 C-11 -13 -3 -16 4 -14 C12 -13 16 -6 14 2 C15 11 8 16 0 15 C-8 16 -15 11 -16 4 C-17 0 -16 -3 -15 -5 Z"
          fill="#a8555b"
          stroke="#6e3236"
          strokeWidth="1.2"
        />
        <circle
          cx="0"
          cy="1"
          r="9"
          fill="none"
          stroke="rgba(255,255,255,0.6)"
          strokeWidth="1.2"
        />
        <path
          d="M0 5 C-5 1 -7 -2 -5 -5 C-3 -7 -1 -6 0 -3 C1 -6 3 -7 5 -5 C7 -2 5 1 0 5 Z"
          fill="rgba(255,240,242,0.88)"
        />
      </g>
    );
  }

  return (
    <g transform="translate(80, 146) rotate(-7)">
      <rect
        x="-34"
        y="-10"
        width="68"
        height="20"
        rx="1.5"
        fill="rgba(235, 221, 192, 0.86)"
        stroke="rgba(182, 165, 130, 0.45)"
        strokeWidth="0.9"
      />
    </g>
  );
}

export function BotanicalSvg({
  kind = 'lavender',
  tape = 'washi_beige',
  className = 'w-full h-full block',
}: {
  kind?: BotanicalId;
  tape?: BotanicalTapeId;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 160 200"
      className={className}
      style={{ filter: 'drop-shadow(1px 3px 4px rgba(45,37,64,0.22))' }}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g strokeLinecap="round" strokeLinejoin="round">
        {kind === 'lavender' && (
          <>
            <path d="M74 182 Q74 114 70 36 M84 182 Q84 112 90 42" stroke="#6d7f57" strokeWidth="2.4" fill="none" />
            {[38, 52, 66, 80, 94, 108].map((y, idx) => (
              <g key={y}>
                <ellipse cx={64 + (idx % 2) * 3} cy={y} rx="5.5" ry="8.5" transform={`rotate(-22 ${64} ${y})`} fill="#8b6fb0" />
                <ellipse cx={74} cy={y + 4} rx="5" ry="8" transform={`rotate(16 ${74} ${y + 4})`} fill="#a387c9" />
                <ellipse cx={91 - (idx % 2) * 3} cy={y + 6} rx="5.5" ry="8.5" transform={`rotate(20 ${91} ${y + 6})`} fill="#7e61a3" />
              </g>
            ))}
          </>
        )}

        {kind === 'rose' && (
          <>
            <path d="M80 184 Q82 128 80 86" stroke="#6f6647" strokeWidth="2.8" fill="none" />
            <path d="M80 132 Q54 118 50 100 Q70 104 80 122Z" fill="#8b8b5b" />
            <path d="M80 144 Q104 134 108 118 Q90 120 80 136Z" fill="#7c7d50" />
            <path d="M54 58 C50 82 64 96 80 96 C96 96 110 82 106 58 C104 40 90 34 80 34 C70 34 56 40 54 58 Z" fill="#c97b84" />
            <path d="M60 56 C58 74 68 86 80 86 C92 86 102 74 100 56 C96 44 88 40 80 40 C72 40 64 44 60 56 Z" fill="#db919a" />
            <path d="M68 54 C68 68 74 74 80 74 C86 74 92 68 92 54 C90 46 84 44 80 44 C76 44 70 46 68 54 Z" fill="#b86770" />
            <path d="M74 52 Q80 46 86 54 Q80 62 74 54" fill="none" stroke="#f5d3d7" strokeWidth="1.6" />
          </>
        )}

        {kind === 'daisy' && (
          <>
            <path d="M80 184 Q78 134 80 84 M80 148 Q60 120 52 94 M80 140 Q100 116 108 92" stroke="#7d8f69" strokeWidth="2.4" fill="none" />
            {[
              [80, 62, 1],
              [52, 86, 0.72],
              [108, 86, 0.72],
            ].map(([cx, cy, s], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
                {Array.from({ length: 14 }, (_, i) => (
                  <ellipse
                    key={i}
                    cx="0"
                    cy="-18"
                    rx="4.2"
                    ry="13"
                    fill="#fcfaf2"
                    stroke="#e3dccb"
                    strokeWidth="0.7"
                    transform={`rotate(${i * (360 / 14)})`}
                  />
                ))}
                <circle cx="0" cy="0" r="8.5" fill="#e5b84b" />
                <circle cx="0" cy="0" r="5" fill="#d19d32" opacity="0.55" />
              </g>
            ))}
          </>
        )}

        {kind === 'sunflower' && (
          <>
            <path d="M80 184 L80 88" stroke="#6c7d56" strokeWidth="3" fill="none" />
            <path d="M80 144 Q52 128 48 110 Q68 112 80 132Z" fill="#829668" />
            {Array.from({ length: 16 }, (_, i) => (
              <ellipse
                key={i}
                cx="80"
                cy="42"
                rx="6"
                ry="22"
                fill="#f0be4a"
                stroke="#d69e2e"
                strokeWidth="0.7"
                transform={`rotate(${i * 22.5} 80 72)`}
              />
            ))}
            <circle cx="80" cy="72" r="18" fill="#6b4432" />
            <circle cx="80" cy="72" r="11" fill="#845742" />
          </>
        )}

        {kind === 'sakura' && (
          <>
            <path d="M44 176 Q74 128 112 42" stroke="#7c5b4f" strokeWidth="2.8" fill="none" />
            {[
              [98, 66, 0.9],
              [70, 108, 0.82],
              [114, 106, 0.72],
            ].map(([cx, cy, s], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <path
                    key={deg}
                    d="M0 -4 C-11 -16 -12 -32 -2 -32 L0 -27 L2 -32 C12 -32 11 -16 0 -4Z"
                    fill="#f5c6d9"
                    stroke="#e2a5be"
                    strokeWidth="0.8"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="4.5" fill="#f0c15a" />
              </g>
            ))}
          </>
        )}

        {kind === 'babys_breath' && (
          <>
            <path d="M80 182 L80 96 M80 124 L46 76 M80 112 L114 68 M80 96 L80 48 M64 100 L56 54 M98 92 L106 44" stroke="#7d7a64" strokeWidth="2" fill="none" />
            {[
              [46, 76], [114, 68], [80, 48], [56, 54], [106, 44], [68, 72], [94, 70], [80, 76], [52, 62], [108, 56],
            ].map(([cx, cy], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <circle cx="0" cy="-4.5" r="4" fill="#fffdf7" stroke="#dfd8c8" strokeWidth="0.6" />
                <circle cx="4.5" cy="0" r="4" fill="#fffdf7" stroke="#dfd8c8" strokeWidth="0.6" />
                <circle cx="0" cy="4.5" r="4" fill="#fffdf7" stroke="#dfd8c8" strokeWidth="0.6" />
                <circle cx="-4.5" cy="0" r="4" fill="#fffdf7" stroke="#dfd8c8" strokeWidth="0.6" />
                <circle cx="0" cy="0" r="2.2" fill="#e8d08b" />
              </g>
            ))}
          </>
        )}

        {kind === 'chamomile' && (
          <>
            <path d="M80 182 Q76 134 64 90 M80 156 Q96 126 106 72" stroke="#768a62" strokeWidth="2.4" fill="none" />
            {[
              [64, 84, 0.85],
              [106, 66, 1],
            ].map(([cx, cy, s], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy}) scale(${s})`}>
                {Array.from({ length: 12 }, (_, i) => (
                  <ellipse key={i} cx="0" cy="-16" rx="4" ry="11" fill="#fffdf5" stroke="#e5decb" strokeWidth="0.7" transform={`rotate(${i * 30})`} />
                ))}
                <circle cx="0" cy="0" r="8" fill="#ebb844" />
              </g>
            ))}
          </>
        )}

        {kind === 'tulip' && (
          <>
            <path d="M80 182 L80 92" stroke="#708561" strokeWidth="2.8" fill="none" />
            <path d="M80 170 Q54 136 58 96 Q74 128 80 160Z" fill="#89a176" />
            <path d="M80 174 Q108 142 104 106 Q88 134 80 164Z" fill="#7c9469" />
            <path d="M56 64 C56 96 104 96 104 64 L96 36 L80 54 L64 36 Z" fill="#e887a7" />
            <path d="M68 38 L80 28 L92 38 L80 54 Z" fill="#f3acc3" />
          </>
        )}

        {kind === 'hydrangea' && (
          <>
            <path d="M80 184 L80 112" stroke="#6f8260" strokeWidth="2.8" fill="none" />
            <path d="M80 154 Q56 142 54 126 Q70 128 80 144Z" fill="#89a176" />
            {[
              [62, 68, '#b5d6f7'],
              [96, 66, '#c7b8f5'],
              [80, 48, '#a6c8f5'],
              [66, 94, '#c7b8f5'],
              [96, 92, '#b5d6f7'],
              [80, 78, '#d9ccf7'],
            ].map(([cx, cy, fill], idx) => (
              <g key={idx} transform={`translate(${cx}, ${cy})`}>
                <circle cx="0" cy="-7" r="7" fill={String(fill)} opacity="0.92" />
                <circle cx="7" cy="0" r="7" fill={String(fill)} opacity="0.92" />
                <circle cx="0" cy="7" r="7" fill={String(fill)} opacity="0.92" />
                <circle cx="-7" cy="0" r="7" fill={String(fill)} opacity="0.92" />
                <circle cx="0" cy="0" r="2.5" fill="#fff9c4" />
              </g>
            ))}
          </>
        )}

        {kind === 'lotus' && (
          <>
            <path d="M80 184 L80 118" stroke="#6f8260" strokeWidth="2.8" fill="none" />
            <path d="M44 88 Q52 54 80 76 Q108 54 116 88 Q98 118 80 118 Q62 118 44 88Z" fill="#edb0c8" />
            <path d="M58 92 Q64 46 80 34 Q96 46 102 92 Q90 116 80 116 Q70 116 58 92Z" fill="#f7cde0" />
            <path d="M70 96 Q74 52 80 40 Q86 52 90 96 Q85 112 80 112 Q75 112 70 96Z" fill="#fff0f6" />
          </>
        )}

        {kind === 'eucalyptus' && (
          <>
            <path d="M80 184 Q84 108 76 28" stroke="#687866" strokeWidth="2.6" fill="none" />
            {[
              [62, 54, -22], [96, 62, 22],
              [60, 86, -26], [98, 94, 26],
              [62, 118, -24], [98, 126, 24],
              [66, 148, -18], [94, 156, 18],
            ].map(([cx, cy, rot], idx) => (
              <ellipse key={idx} cx={cx} cy={cy} rx="15" ry="11" transform={`rotate(${rot} ${cx} ${cy})`} fill="#849e8a" stroke="#6a8270" strokeWidth="0.9" />
            ))}
            <ellipse cx="76" cy="28" rx="11" ry="9" fill="#95ae9b" stroke="#6a8270" strokeWidth="0.9" />
          </>
        )}

        {kind === 'fern' && (
          <>
            <path d="M80 184 Q76 104 82 24" stroke="#647d5b" strokeWidth="2.4" fill="none" />
            {[44, 62, 80, 98, 116, 134, 152].map((y, idx) => {
              const span = 14 + idx * 4.5;
              return (
                <g key={y}>
                  <path d={`M79 ${y} Q${79 - span} ${y - 6} ${79 - span - 6} ${y - 12} Q${79 - span * 0.5} ${y - 12} 79 ${y - 4}Z`} fill="#7fa377" />
                  <path d={`M80 ${y} Q${80 + span} ${y - 6} ${80 + span + 6} ${y - 12} Q${80 + span * 0.5} ${y - 12} 80 ${y - 4}Z`} fill="#8db085" />
                </g>
              );
            })}
          </>
        )}

        {kind === 'ginkgo' && (
          <>
            <path d="M80 182 Q78 142 80 112" stroke="#998247" strokeWidth="2.6" fill="none" />
            <path d="M80 114 L36 68 Q56 36 78 52 L80 72 L84 52 Q106 36 124 68 Z" fill="#f0c456" />
            <path d="M80 112 L58 64 M80 112 L102 64" stroke="#c79e33" strokeWidth="1.2" />
          </>
        )}

        {kind === 'maple' && (
          <>
            <path d="M80 184 L80 132" stroke="#8f4335" strokeWidth="2.6" fill="none" />
            <path
              d="M80 30 L92 64 L124 54 L106 86 L132 104 L98 114 L106 136 L80 124 L54 136 L62 114 L28 104 L54 86 L36 54 L68 64 Z"
              fill="#d9634c"
            />
            <path d="M80 124 L80 54 M80 100 L52 74 M80 100 L108 74" stroke="#a63d2b" strokeWidth="1.2" />
          </>
        )}

        {kind === 'olive' && (
          <>
            <path d="M78 184 Q84 114 78 32" stroke="#7d6f56" strokeWidth="2.4" fill="none" />
            {[
              [56, 56, -32], [102, 66, 32],
              [54, 94, -32], [104, 104, 32],
              [58, 134, -30], [102, 144, 30],
            ].map(([cx, cy, rot], idx) => (
              <ellipse key={idx} cx={cx} cy={cy} rx="18" ry="5.8" transform={`rotate(${rot} ${cx} ${cy})`} fill="#95ad87" />
            ))}
            <circle cx="88" cy="84" r="6.5" fill="#526146" />
            <circle cx="72" cy="118" r="6.5" fill="#526146" />
          </>
        )}

        {kind === 'monstera' && (
          <>
            <path d="M80 184 L80 136" stroke="#53785a" strokeWidth="3" fill="none" />
            <path
              d="M80 32 C116 34 130 62 126 78 L100 84 L126 94 C124 112 114 128 80 138 C46 128 36 112 34 94 L60 84 L34 78 C30 62 44 34 80 32 Z"
              fill="#6e9e77"
            />
            <path d="M80 42 L80 132" stroke="#476e4e" strokeWidth="1.5" />
          </>
        )}

        {kind === 'clover' && (
          <>
            <path d="M80 184 Q86 140 80 98" stroke="#5b8c58" strokeWidth="2.6" fill="none" />
            {[
              [62, 68, -45],
              [98, 68, 45],
              [62, 102, -135],
              [98, 102, 135],
            ].map(([cx, cy, rot], idx) => (
              <path
                key={idx}
                d="M0 0 C-14 -8 -16 -24 -4 -26 C0 -26 2 -20 0 -18 C-2 -20 0 -26 4 -26 C16 -24 14 -8 0 0Z"
                transform={`translate(${cx}, ${cy}) rotate(${rot})`}
                fill="#7ec479"
              />
            ))}
          </>
        )}

        {kind === 'wheat' && (
          <>
            <path d="M80 184 L80 44" stroke="#b38c45" strokeWidth="2.4" fill="none" />
            {[46, 62, 78, 94, 110, 126].map((y) => (
              <g key={y}>
                <ellipse cx="68" cy={y} rx="6.5" ry="11" transform={`rotate(-28 68 ${y})`} fill="#ecc568" />
                <ellipse cx="92" cy={y + 4} rx="6.5" ry="11" transform={`rotate(28 92 ${y + 4})`} fill="#e0b24a" />
              </g>
            ))}
            <ellipse cx="80" cy="34" rx="5.5" ry="10" fill="#ecc568" />
          </>
        )}

        {kind === 'pine' && (
          <>
            <path d="M80 184 L80 40" stroke="#705144" strokeWidth="2.8" fill="none" />
            {[56, 86, 116, 146].map((y, idx) => (
              <g key={y}>
                <path d={`M80 ${y} L${50 - idx * 4} ${y - 22} M80 ${y} L${44 - idx * 4} ${y - 8} M80 ${y} L${110 + idx * 4} ${y - 22} M80 ${y} L${116 + idx * 4} ${y - 8}`} stroke="#537a5b" strokeWidth="2.4" />
              </g>
            ))}
            <ellipse cx="80" cy="134" rx="10" ry="14" fill="#9c6f52" />
          </>
        )}

        {kind === 'bouquet' && (
          <>
            <path d="M62 126 L80 176 L98 126 Z" fill="#e6cfa8" />
            <path d="M80 126 L80 72 M72 126 L58 84 M88 126 L102 84" stroke="#6c8c64" strokeWidth="2.4" />
            <circle cx="58" cy="80" r="13" fill="#e88ec6" />
            <circle cx="102" cy="80" r="13" fill="#f4c55b" />
            <circle cx="80" cy="64" r="15" fill="#b497d6" />
            <circle cx="58" cy="80" r="4" fill="#fff5b8" />
            <circle cx="102" cy="80" r="4" fill="#704a38" />
            <circle cx="80" cy="64" r="4.5" fill="#fff5b8" />
            <path d="M66 134 Q80 144 94 134" fill="none" stroke="#c9468f" strokeWidth="2.8" />
          </>
        )}

        {renderBotanicalTape(tape)}
      </g>
    </svg>
  );
}
