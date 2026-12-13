export type StateArtKind =
  | '404'
  | 'empty'
  | 'search'
  | 'bell'
  | 'error'
  | 'cat'
  | 'coffee'
  | 'star'
  | 'book'
  | 'flower';

export function StateArt({
  kind,
  className = 'w-[min(240px,90%)] h-auto block',
}: {
  kind: StateArtKind;
  className?: string;
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 160"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g
        stroke="#2d2540"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {kind === '404' && (
          <>
            <rect
              x="53"
              y="20"
              width="132"
              height="121"
              rx="3"
              fill="#e88ec6"
              transform="rotate(7 119 80)"
            />
            <path d="M48 17h111l22 23v107H48z" fill="#fff" />
            <path d="M159 17v23h22" fill="#f6c964" />
            <path d="M64 32v102" stroke="#e63950" opacity=".65" />
            <path
              d="M74 54h90m-90 20h90m-90 20h90m-90 20h90"
              stroke="#b7cae8"
            />
            <rect
              x="80"
              y="65"
              width="103"
              height="42"
              fill="#f6c964"
              transform="rotate(-8 131 86)"
            />
            <text
              x="131"
              y="93"
              textAnchor="middle"
              fontSize="32"
              fontWeight="800"
              fill="#2d2540"
              stroke="none"
              transform="rotate(-8 131 86)"
            >
              404
            </text>
            <path
              d="M183 123l17 18m-21-10a15 15 0 1 0 0-30 15 15 0 0 0 0 30Z"
              fill="#69dfe1"
            />
          </>
        )}

        {kind === 'search' && (
          <>
            <rect
              x="42"
              y="28"
              width="130"
              height="99"
              fill="#fff"
              transform="rotate(-5 107 78)"
            />
            <path d="M59 48h85M59 64h60M59 81h60" stroke="#a7a1b2" />
            <circle cx="150" cy="92" r="34" fill="#f6c964" />
            <circle cx="150" cy="92" r="25" fill="#fff" />
            <path d="M143 85l14 14m0-14-14 14" stroke="#e63950" />
            <path d="m175 116 24 24" strokeWidth="12" />
            <path d="m175 116 24 24" stroke="#e88ec6" strokeWidth="7" />
          </>
        )}

        {kind === 'bell' && (
          <>
            <path
              d="M76 101h88c-9-11-13-18-13-40a31 31 0 0 0-62 0c0 22-4 29-13 40Z"
              fill="#f6c964"
            />
            <path d="M107 110a13 13 0 0 0 26 0" fill="#e88ec6" />
            <path d="M120 28v-9M68 45l-11-7m115 7 11-7" />
            <circle cx="166" cy="111" r="25" fill="#69dfe1" />
            <path d="m153 111 9 9 17-18" fill="none" />
          </>
        )}

        {kind === 'error' && (
          <>
            <rect
              x="53"
              y="20"
              width="132"
              height="121"
              rx="3"
              fill="#e88ec6"
              transform="rotate(6 119 80)"
            />
            <path d="M48 18h126v126H48z" fill="#fff" />
            <path d="M64 28v106" stroke="#e63950" opacity=".65" />
            <path
              d="M74 52h86m-86 20h86m-86 20h86m-86 20h86"
              stroke="#b7cae8"
            />
            <path d="M120 46 158 112H82Z" fill="#f6c964" />
            <path d="M120 71v18" stroke="#2d2540" strokeWidth="3.2" />
            <circle cx="120" cy="99" r="2.2" fill="#e63950" stroke="none" />
          </>
        )}

        {kind === 'empty' && (
          <>
            <rect
              x="65"
              y="17"
              width="116"
              height="115"
              fill="#e88ec6"
              transform="rotate(7 123 74)"
            />
            <rect x="53" y="22" width="116" height="115" fill="#fff" />
            <path d="M73 22v115" stroke="#e63950" />
            <path
              d="M84 48h68M84 68h68M84 88h68M84 108h68"
              stroke="#b7cae8"
            />
            <path
              d="M35 88h62l9 14h27l10-14h62l-8 50H43Z"
              fill="#69dfe1"
            />
            <path d="M35 88l15-19h21m112 0h7l15 19" fill="none" />
            <path d="M109 120h22" />
          </>
        )}

        {kind === 'cat' && (
          <>
            <path
              d="M72 56 64 24l30 18c8-3 17-4 26-4s18 1 26 4l30-18-8 32c10 11 16 25 16 40 0 28-28 46-64 46s-64-18-64-46c0-15 6-29 16-40Z"
              fill="#fff"
            />
            <path d="M77 50 72 34l16 10Z" fill="#e88ec6" stroke="none" />
            <path d="M163 50 168 34l-16 10Z" fill="#e88ec6" stroke="none" />
            <circle cx="96" cy="84" r="4.5" fill="#2d2540" stroke="none" />
            <circle cx="144" cy="84" r="4.5" fill="#2d2540" stroke="none" />
            <ellipse
              cx="84"
              cy="97"
              rx="8"
              ry="4.5"
              fill="#e88ec6"
              opacity=".7"
              stroke="none"
            />
            <ellipse
              cx="156"
              cy="97"
              rx="8"
              ry="4.5"
              fill="#e88ec6"
              opacity=".7"
              stroke="none"
            />
            <path d="M115 94h10l-5 6Z" fill="#c9468f" />
            <path d="M108 106c4 5 9 5 12 0 3 5 8 5 12 0" fill="none" />
            <path d="M52 86h20m-22 10h22m116-10h-20m22 10h-22" />
          </>
        )}

        {kind === 'coffee' && (
          <>
            <path
              d="M66 64h94v46c0 20-16 32-47 32s-47-12-47-32V64Z"
              fill="#f6c964"
            />
            <path d="M160 74h14c10 0 16 7 16 17s-6 17-16 17h-14" fill="none" />
            <rect x="62" y="56" width="102" height="12" rx="6" fill="#fff" />
            <path
              d="M113 88c-5-7-15-4-15 3 0 8 15 16 15 16s15-8 15-16c0-7-10-10-15-3Z"
              fill="#e88ec6"
            />
            <path
              d="M92 44c-4-7 4-12 0-19m21 19c-4-7 4-12 0-19m21 19c-4-7 4-12 0-19"
              fill="none"
              stroke="#c9468f"
            />
          </>
        )}

        {kind === 'star' && (
          <>
            <path
              d="M120 20 139 58l42 6-30 30 7 42-38-20-38 20 7-42-30-30 42-6Z"
              fill="#f6c964"
            />
            <circle cx="106" cy="78" r="4" fill="#2d2540" stroke="none" />
            <circle cx="134" cy="78" r="4" fill="#2d2540" stroke="none" />
            <path d="M111 91c5 6 13 6 18 0" fill="none" />
            <ellipse
              cx="94"
              cy="87"
              rx="6"
              ry="3.5"
              fill="#e88ec6"
              stroke="none"
            />
            <ellipse
              cx="146"
              cy="87"
              rx="6"
              ry="3.5"
              fill="#e88ec6"
              stroke="none"
            />
          </>
        )}

        {kind === 'book' && (
          <>
            <path
              d="M44 42c24-8 52-4 76 10 24-14 52-18 76-10v82c-24-8-52-4-76 8-24-12-52-16-76-8Z"
              fill="#fff"
            />
            <path d="M120 52v80" />
            <path
              d="M60 66c14-3 28-1 42 5m-42 18c14-3 28-1 42 5m-42 18c14-3 28-1 42 5"
              stroke="#b7cae8"
            />
            <path
              d="M138 71c14-6 28-8 42-5m-42 28c14-6 28-8 42-5m-42 28c14-6 28-8 42-5"
              stroke="#b7cae8"
            />
            <path d="M148 39v38l8-7 8 7V38Z" fill="#e88ec6" />
          </>
        )}

        {kind === 'flower' && (
          <>
            <path d="M120 88v50" stroke="#4d8b6f" strokeWidth="3.5" />
            <path
              d="M120 118c-14-10-26-8-28 2 10 8 20 8 28-2Zm0-6c14-10 26-8 28 2-10 8-20 8-28-2Z"
              fill="#69dfe1"
            />
            <circle cx="120" cy="40" r="16" fill="#e88ec6" />
            <circle cx="144" cy="57" r="16" fill="#e88ec6" />
            <circle cx="135" cy="84" r="16" fill="#e88ec6" />
            <circle cx="105" cy="84" r="16" fill="#e88ec6" />
            <circle cx="96" cy="57" r="16" fill="#e88ec6" />
            <circle cx="120" cy="64" r="18" fill="#f6c964" />
            <circle cx="114" cy="62" r="2.6" fill="#2d2540" stroke="none" />
            <circle cx="126" cy="62" r="2.6" fill="#2d2540" stroke="none" />
            <path d="M115 69c3 4 7 4 10 0" fill="none" />
          </>
        )}

        <path d="M21 34v18m-9-9h18M215 108v18m-9-9h18" stroke="#c9468f" />
        <circle cx="210" cy="27" r="5" fill="#69dfe1" />
      </g>
    </svg>
  );
}
