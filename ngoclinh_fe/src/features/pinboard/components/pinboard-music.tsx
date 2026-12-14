'use client';

import type { BoardItem, MusicStyleId } from '../lib/board';

export function MusicDeviceSvg({
  styleId = 'cassette',
  color = '#f3d1e4',
  isPlaying = false,
  title,
  className = 'h-full w-full block',
}: {
  styleId?: MusicStyleId;
  color?: string;
  isPlaying?: boolean;
  title?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 220 156"
      className={className}
      style={{ filter: 'drop-shadow(1px 3px 5px rgba(45,37,64,0.22))' }}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      {styleId === 'cassette' && (
        <g stroke="#3a2c2a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          {/* Outer vintage cassette shell */}
          <rect x="12" y="18" width="196" height="120" rx="11" fill={color} />
          <rect
            x="16"
            y="22"
            width="188"
            height="112"
            rx="8"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.3"
          />
          {/* 4 corner brass screws */}
          {[
            [22, 28],
            [198, 28],
            [22, 128],
            [198, 128],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="3.4" fill="#d9c3a3" strokeWidth="1.3" />
              <line
                x1={cx - 1.7}
                y1={cy - 1.7}
                x2={cx + 1.7}
                y2={cy + 1.7}
                strokeWidth="1.1"
              />
            </g>
          ))}

          {/* Cream vintage paper label */}
          <rect x="26" y="30" width="168" height="70" rx="5" fill="#fbf4e6" />
          {/* Retro dual-tone stripe band */}
          <rect x="26" y="34" width="168" height="10" fill="#e6b68a" stroke="none" />
          <rect x="26" y="44" width="168" height="4" fill="#c97b63" stroke="none" />
          <line x1="26" y1="34" x2="194" y2="34" strokeWidth="1.4" />
          <line x1="26" y1="48" x2="194" y2="48" strokeWidth="1.4" />

          {/* Side A badge & title */}
          <rect x="33" y="52" width="16" height="12" rx="2" fill="#3a2c2a" stroke="none" />
          <text
            x="41"
            y="61"
            textAnchor="middle"
            fontSize="8.5"
            fontWeight="800"
            fill="#fbf4e6"
            stroke="none"
          >
            A
          </text>
          <text
            x="116"
            y="61.5"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="700"
            fill="#3a2c2a"
            stroke="none"
          >
            {(title || 'BĂNG CASSETTE').slice(0, 20)}
          </text>
          <line
            x1="54"
            y1="64.5"
            x2="184"
            y2="64.5"
            stroke="#c7b8a3"
            strokeWidth="1"
            strokeDasharray="2 2"
          />

          {/* Recessed dark tape window */}
          <rect x="46" y="69" width="128" height="26" rx="13" fill="#2c2224" />
          {/* Tape spool rings */}
          <circle cx="72" cy="82" r="15" fill="none" stroke="#5b4642" strokeWidth="4" />
          <circle cx="148" cy="82" r="15" fill="none" stroke="#5b4642" strokeWidth="4" />
          {/* Magnetic tape window */}
          <rect x="90" y="74" width="40" height="16" rx="2.5" fill="#463331" stroke="#6c524c" strokeWidth="1.2" />
          <line x1="94" y1="79" x2="126" y2="79" stroke="#8b6b5d" strokeWidth="1.3" />
          <line x1="94" y1="84" x2="126" y2="84" stroke="#8b6b5d" strokeWidth="1.3" />

          {/* Left sprocket reel */}
          <g transform="translate(72, 82)">
            <g className={isPlaying ? 'music-spin' : ''}>
              <circle cx="0" cy="0" r="9.5" fill="#f8efe0" strokeWidth="1.6" />
              <circle cx="0" cy="0" r="4" fill="#2c2224" stroke="none" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="-4.5"
                  x2="0"
                  y2="-8.5"
                  stroke="#3a2c2a"
                  strokeWidth="1.8"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </g>
          {/* Right sprocket reel */}
          <g transform="translate(148, 82)">
            <g className={isPlaying ? 'music-spin' : ''}>
              <circle cx="0" cy="0" r="9.5" fill="#f8efe0" strokeWidth="1.6" />
              <circle cx="0" cy="0" r="4" fill="#2c2224" stroke="none" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <line
                  key={deg}
                  x1="0"
                  y1="-4.5"
                  x2="0"
                  y2="-8.5"
                  stroke="#3a2c2a"
                  strokeWidth="1.8"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </g>

          {/* Bottom trapezoid bridge */}
          <path d="M52 138 L62 114 H158 L168 138 Z" fill="#dfd0c0" />
          <circle cx="76" cy="127" r="3.8" fill="#2c2224" />
          <circle cx="144" cy="127" r="3.8" fill="#2c2224" />
          <circle cx="96" cy="130" r="2.3" fill="#2c2224" />
          <circle cx="124" cy="130" r="2.3" fill="#2c2224" />
          <rect x="106" y="124" width="8" height="6" rx="1.5" fill="#2c2224" />
        </g>
      )}

      {styleId === 'vinyl' && (
        <g stroke="#2a2228" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <g transform="translate(110, 78)">
            <g className={isPlaying ? 'music-spin' : ''}>
              {/* Outer dark charcoal vinyl disc */}
              <circle cx="0" cy="0" r="65" fill="#211d26" />
              <circle cx="0" cy="0" r="61" fill="none" stroke="#36303d" strokeWidth="1" />
              <circle cx="0" cy="0" r="55" fill="none" stroke="#3f3848" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="49" fill="none" stroke="#332d3b" strokeWidth="1" />
              <circle cx="0" cy="0" r="43" fill="none" stroke="#443c4d" strokeWidth="1.2" />
              <circle cx="0" cy="0" r="37" fill="none" stroke="#332d3b" strokeWidth="1" />
              <circle cx="0" cy="0" r="31" fill="none" stroke="#423a4b" strokeWidth="1.2" />

              {/* Warm vintage light sheen wedges */}
              <path
                d="M -42 -36 A 55 55 0 0 1 -14 -53"
                fill="none"
                stroke="rgba(255,244,225,0.22)"
                strokeWidth="4"
              />
              <path
                d="M -32 -28 A 42 42 0 0 1 -10 -40"
                fill="none"
                stroke="rgba(255,244,225,0.16)"
                strokeWidth="3"
              />
              <path
                d="M 42 36 A 55 55 0 0 1 14 53"
                fill="none"
                stroke="rgba(255,244,225,0.22)"
                strokeWidth="4"
              />
              <path
                d="M 32 28 A 42 42 0 0 1 10 40"
                fill="none"
                stroke="rgba(255,244,225,0.16)"
                strokeWidth="3"
              />

              {/* Vintage paper center label */}
              <circle cx="0" cy="0" r="24" fill={color === '#f3d1e4' ? '#f3d5c0' : color} strokeWidth="1.8" />
              <circle cx="0" cy="0" r="20" fill="none" stroke="#fbf4e6" strokeWidth="1.2" />
              <circle
                cx="0"
                cy="0"
                r="15.5"
                fill="none"
                stroke="#6b4e3d"
                strokeWidth="1"
                strokeDasharray="3.5 2.5"
              />
              <text
                x="0"
                y="-9.5"
                textAnchor="middle"
                fontSize="5.2"
                fontWeight="800"
                fill="#3a2c2a"
                stroke="none"
                letterSpacing="0.8"
              >
                33⅓ RPM
              </text>
              <text
                x="0"
                y="13"
                textAnchor="middle"
                fontSize="5"
                fontWeight="700"
                fill="#6b4e3d"
                stroke="none"
                letterSpacing="0.6"
              >
                STEREO
              </text>
              <circle cx="-11" cy="0" r="1.4" fill="#3a2c2a" stroke="none" />
              <circle cx="11" cy="0" r="1.4" fill="#3a2c2a" stroke="none" />
              {/* Center spindle hole */}
              <circle cx="0" cy="0" r="5" fill="#fbf4e6" strokeWidth="1.8" />
            </g>
          </g>
        </g>
      )}

      {styleId === 'music_box' && (
        <g stroke="#3a2c2a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          {/* Open carved vintage lid */}
          <g
            transform={`translate(110, 58) scale(1, ${isPlaying ? 1 : 0.42})`}
            style={{ transition: 'transform 0.35s ease' }}
          >
            <path
              d="M -62 0 L -46 -40 L -20 -46 H 20 L 46 -40 L 62 0 Z"
              fill={color === '#f3d1e4' ? '#eabec8' : color}
            />
            <path
              d="M -52 -4 L -40 -34 L -18 -39 H 18 L 40 -34 L 52 -4 Z"
              fill="#fbf4e6"
              strokeWidth="1.5"
            />
            {/* Filigree cut-out motif */}
            <circle cx="0" cy="-22" r="9" fill={color === '#f3d1e4' ? '#eabec8' : color} strokeWidth="1.3" />
            <circle cx="-22" cy="-19" r="5.5" fill={color === '#f3d1e4' ? '#eabec8' : color} strokeWidth="1.3" />
            <circle cx="22" cy="-19" r="5.5" fill={color === '#f3d1e4' ? '#eabec8' : color} strokeWidth="1.3" />
            <circle cx="0" cy="-22" r="3" fill="#d9a648" strokeWidth="1.1" />
            {/* Brass top ornament */}
            <circle cx="0" cy="-46" r="4.5" fill="#e5b85c" strokeWidth="1.6" />
          </g>

          {/* Velvet interior tray */}
          <path d="M 48 58 H 172 L 180 86 H 40 Z" fill="#5e3b47" />
          <path d="M 54 63 H 166 L 171 81 H 49 Z" fill="#7a4e5c" stroke="none" />

          {/* Brass music comb & rotating gear */}
          <rect x="64" y="67" width="38" height="11" rx="2" fill="#e5b85c" strokeWidth="1.5" />
          {[69, 74, 79, 84, 89, 94].map((x) => (
            <line key={x} x1={x} y1="67" x2={x} y2="75" stroke="#3a2c2a" strokeWidth="1.1" />
          ))}
          <g transform="translate(132, 72)">
            <g className={isPlaying ? 'music-spin' : ''}>
              <circle cx="0" cy="0" r="11" fill="#e5b85c" strokeWidth="1.6" />
              <circle cx="0" cy="0" r="4" fill="#fbf4e6" strokeWidth="1.2" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <rect
                  key={deg}
                  x="-2"
                  y="-13.5"
                  width="4"
                  height="4"
                  fill="#e5b85c"
                  strokeWidth="1.1"
                  transform={`rotate(${deg})`}
                />
              ))}
            </g>
          </g>

          {/* Vintage beveled front base */}
          <path
            d="M 40 86 H 180 L 168 136 H 52 Z"
            fill={color === '#f3d1e4' ? '#eabec8' : color}
          />
          <path d="M 52 94 H 168 L 160 128 H 60 Z" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" />
          {/* Brass keyhole clasp */}
          <rect x="98" y="83" width="24" height="14" rx="4" fill="#e5b85c" strokeWidth="1.7" />
          <circle cx="110" cy="90" r="2.6" fill="#3a2c2a" stroke="none" />

          {isPlaying && (
            <>
              <text x="48" y="34" fontSize="15" fill="#b84a6f" stroke="none" className="music-float-1">♪</text>
              <text x="162" y="30" fontSize="14" fill="#3a2c2a" stroke="none" className="music-float-2">♫</text>
            </>
          )}
        </g>
      )}

      {styleId === 'radio' && (
        <g stroke="#3a2c2a" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          {/* Chrome carry handle & telescoping antenna */}
          <path d="M 58 32 V 17 Q 58 13 62 13 H 158 Q 162 13 162 17 V 32" fill="none" stroke="#4f4644" strokeWidth="3.2" />
          <line x1="176" y1="32" x2="195" y2="8" stroke="#4f4644" strokeWidth="2.5" />
          <circle cx="196" cy="7" r="3.2" fill="#e5b85c" strokeWidth="1.5" />

          {/* Retro rounded radio cabinet */}
          <rect
            x="24"
            y="32"
            width="172"
            height="106"
            rx="16"
            fill={color === '#f3d1e4' ? '#a8cfa9' : color}
          />
          {/* Cream front face bezel */}
          <rect x="33" y="40" width="154" height="90" rx="11" fill="#fbf4e6" strokeWidth="1.6" />

          {/* Left slatted vintage speaker grille */}
          <g className={isPlaying ? 'music-pulse' : ''} style={{ transformOrigin: '73px 85px' }}>
            <rect x="42" y="49" width="62" height="72" rx="8" fill="#efe4d2" strokeWidth="1.5" />
            {[59, 67, 75, 83, 91, 99, 107].map((y) => (
              <line key={y} x1="50" y1={y} x2="96" y2={y} stroke="#4f4644" strokeWidth="2.3" />
            ))}
          </g>

          {/* Right circular retro tuning dial */}
          <circle cx="145" cy="77" r="24" fill="#dfd0bc" strokeWidth="1.7" />
          <circle cx="145" cy="77" r="18" fill="#fffdf8" strokeWidth="1.4" />
          <circle
            cx="145"
            cy="77"
            r="14"
            fill="none"
            stroke="#c97b63"
            strokeWidth="1.2"
            strokeDasharray="2 3"
          />
          {/* Tuning needle */}
          <line
            x1="145"
            y1="77"
            x2={isPlaying ? 155 : 136}
            y2="65"
            stroke="#c94a3d"
            strokeWidth="2"
          />
          <circle cx="145" cy="77" r="5" fill="#e5b85c" strokeWidth="1.5" />

          {/* Warm power LED & two small brass knobs */}
          <circle
            cx="121"
            cy="53"
            r="3.2"
            fill={isPlaying ? '#e5923d' : '#b7aa99'}
            strokeWidth="1.3"
          />
          <circle cx="131" cy="113" r="6.5" fill="#e5b85c" strokeWidth="1.5" />
          <circle cx="159" cy="113" r="6.5" fill="#e5b85c" strokeWidth="1.5" />

          {isPlaying && (
            <>
              <text x="38" y="24" fontSize="15" fill="#c94a3d" stroke="none" className="music-float-1">♪</text>
              <text x="150" y="22" fontSize="14" fill="#3a2c2a" stroke="none" className="music-float-2">♫</text>
            </>
          )}
        </g>
      )}
    </svg>
  );
}

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function PinboardMusicCard({
  entry,
  isPlaying,
  showSeekBar = false,
  progress,
  currentTime = 0,
  duration = 0,
  onSeek,
}: {
  entry: BoardItem;
  isPlaying: boolean;
  showSeekBar?: boolean;
  progress: number;
  currentTime?: number;
  duration?: number;
  onSeek?: (ratio: number) => void;
}) {
  const hasAudio = Boolean(entry.audio_url);
  const clampedProgress = Math.min(100, Math.max(0, progress));
  return (
    <div
      className="relative flex h-full w-full cursor-pointer flex-col items-center justify-between p-1"
      title={
        hasAudio
          ? isPlaying
            ? 'Bấm để dừng nhạc'
            : 'Bấm để phát nhạc'
          : 'Bấm để chọn nhạc từ máy'
      }
    >
      <div className="min-h-0 w-full flex-1">
        <MusicDeviceSvg
          styleId={entry.music_style ?? 'cassette'}
          color={entry.color || '#f3d1e4'}
          isPlaying={isPlaying}
          title={entry.title || entry.audio_name}
        />
      </div>

      <div className="mt-1 flex w-full flex-col items-center gap-1 px-1">
        <div className="flex w-full items-center justify-between gap-1 text-[10.5px] font-extrabold text-[#2d2540]">
          <span className="truncate">
            {entry.audio_name || entry.title || 'Chưa chọn nhạc'}
          </span>
          <span
            className={`shrink-0 rounded-full border border-[#2d2540] px-1.5 py-0.2 text-[9px] font-black ${
              isPlaying
                ? 'bg-[#69dfe1] text-[#2d2540]'
                : hasAudio
                  ? 'bg-primary text-[#2d2540]'
                  : 'bg-white text-[#5d566e]'
            }`}
          >
            {isPlaying ? 'Đang phát' : hasAudio ? 'Phát' : 'Chọn nhạc'}
          </span>
        </div>

        {(isPlaying || showSeekBar) && (
          <div
            className="flex w-full flex-col gap-0.5"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="range"
              min={0}
              max={100}
              step={0.1}
              value={clampedProgress}
              aria-label="Tua bài hát"
              title="Kéo hoặc bấm để tua bài hát"
              onChange={(e) => onSeek?.(Number(e.target.value) / 100)}
              className="h-2 w-full cursor-pointer appearance-none rounded-full border border-[#2d2540] bg-white accent-[#e88ec6]"
              style={{
                background: `linear-gradient(to right, #e88ec6 0%, #e88ec6 ${clampedProgress}%, #ffffff ${clampedProgress}%, #ffffff 100%)`,
              }}
            />
            {duration > 0 && (
              <div className="flex w-full justify-between text-[9px] font-bold text-[#5d566e] tabular-nums">
                <span>{formatAudioTime(currentTime)}</span>
                <span>{formatAudioTime(duration)}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
