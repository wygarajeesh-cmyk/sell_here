import { useState } from 'react';
import type { ProductArtworkKey } from '../types';

interface ProductVisualProps {
  imageUrl?: string;
  artworkKey: ProductArtworkKey;
  accentTone?: string;
  alt: string;
  className?: string;
}

function StudioArtwork({
  artworkKey,
  accentTone = '#0F2942',
}: {
  artworkKey: ProductArtworkKey;
  accentTone?: string;
}) {
  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#F4F6F9] overflow-hidden select-none">
      {/* Subtle architectural plinth backdrop */}
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full"
        aria-hidden="true"
        role="presentation"
      >
        <defs>
          <linearGradient id={`bg-${artworkKey}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#EBF0F5" />
          </linearGradient>
          <filter id={`shadow-${artworkKey}`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#0F2942" floodOpacity="0.12" />
          </filter>
        </defs>
        <rect width="400" height="300" fill={`url(#bg-${artworkKey})`} />
        <ellipse cx="200" cy="242" rx="110" ry="12" fill="#0F2942" opacity="0.06" />
        <rect x="64" y="230" width="272" height="16" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />

        <g filter={`url(#shadow-${artworkKey})`}>
          {artworkKey === 'keyboard' && (
            <g transform="translate(82, 118)">
              <rect x="0" y="18" width="236" height="86" rx="10" fill={accentTone} />
              <rect x="8" y="25" width="220" height="72" rx="7" fill="#1E293B" />
              {[0, 1, 2, 3].map((row) =>
                Array.from({ length: row === 3 ? 8 : 11 }).map((_, col) => {
                  const isSpace = row === 3 && col === 3;
                  const isAccent = row === 0 && col === 0;
                  const x = 16 + col * (row === 3 ? 25 : 18.5) + (row === 3 && col > 3 ? 16 : 0);
                  const w = isSpace ? 42 : row === 3 ? 21 : 15;
                  return (
                    <rect
                      key={`${row}-${col}`}
                      x={x}
                      y={33 + row * 14.5}
                      width={w}
                      height="11"
                      rx="2.5"
                      fill={isAccent ? '#EA580C' : '#F1F5F9'}
                    />
                  );
                })
              )}
            </g>
          )}

          {artworkKey === 'speaker' && (
            <g transform="translate(132, 74)">
              <rect x="0" y="0" width="136" height="156" rx="28" fill={accentTone} />
              <rect x="12" y="14" width="112" height="128" rx="20" fill="#234E78" />
              {[0, 1, 2, 3, 4, 5, 6].map((r) =>
                [0, 1, 2, 3, 4, 5].map((c) => (
                  <circle
                    key={`${r}-${c}`}
                    cx={29 + c * 15.5}
                    cy={32 + r * 15}
                    r="2.6"
                    fill="#0F2942"
                    opacity="0.48"
                  />
                ))
              )}
              <circle cx="68" cy="14" r="4" fill="#EA580C" />
            </g>
          )}

          {artworkKey === 'kurta' && (
            <g transform="translate(122, 54)">
              <path
                d="M52 12 H104 L118 28 L148 58 L130 82 L112 64 V174 H44 V64 L26 82 L8 58 L38 28 Z"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="2"
              />
              <path d="M58 12 Q78 28 98 12" fill="none" stroke={accentTone} strokeWidth="5" strokeLinecap="round" />
              <line x1="78" y1="22" x2="78" y2="82" stroke={accentTone} strokeWidth="3" />
              <circle cx="78" cy="36" r="2.2" fill="#0F2942" />
              <circle cx="78" cy="52" r="2.2" fill="#0F2942" />
              <circle cx="78" cy="68" r="2.2" fill="#0F2942" />
              <path d="M44 166 H112" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="4 4" />
            </g>
          )}

          {artworkKey === 'tote' && (
            <g transform="translate(126, 62)">
              <path d="M44 64 C44 12, 104 12, 104 64" fill="none" stroke="#92400E" strokeWidth="10" strokeLinecap="round" />
              <path d="M18 62 H130 L140 166 H8 Z" rx="6" fill="#E6DED1" stroke="#C5B7A2" strokeWidth="2" />
              <rect x="44" y="92" width="60" height="46" rx="4" fill="#DCD1C0" />
              <rect x="42" y="62" width="64" height="6" rx="3" fill="#0F2942" opacity="0.2" />
              <circle cx="74" cy="78" r="4" fill="#92400E" />
            </g>
          )}

          {artworkKey === 'sneakers' && (
            <g transform="translate(88, 120)">
              <path
                d="M14 82 C14 58, 34 32, 62 28 L88 46 C112 58, 168 58, 206 72 C222 78, 224 94, 212 100 H18 Z"
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="2"
              />
              <path d="M18 92 H214 C220 92, 220 108, 210 108 H22 C14 108, 12 92, 18 92 Z" fill={accentTone} />
              <path d="M68 38 L88 52 M80 44 L100 58 M92 50 L112 62" stroke="#EA580C" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M36 74 Q100 62 178 82" fill="none" stroke="#CBD5E1" strokeWidth="2.5" />
            </g>
          )}

          {artworkKey === 'french_press' && (
            <g transform="translate(136, 56)">
              <path d="M98 62 H126 C136 62, 136 128, 126 128 H98" fill="none" stroke={accentTone} strokeWidth="9" strokeLinecap="round" />
              <rect x="30" y="54" width="68" height="114" rx="8" fill="#FFFFFF" fillOpacity="0.88" stroke="#94A3B8" strokeWidth="2.5" />
              <rect x="34" y="102" width="60" height="62" rx="4" fill="#5C3A21" opacity="0.85" />
              <rect x="26" y="42" width="76" height="14" rx="6" fill={accentTone} />
              <rect x="26" y="162" width="76" height="10" rx="5" fill={accentTone} />
              <line x1="64" y1="18" x2="64" y2="124" stroke="#64748B" strokeWidth="4" />
              <circle cx="64" cy="14" r="9" fill="#EA580C" />
              <line x1="34" y1="124" x2="94" y2="124" stroke="#0F2942" strokeWidth="4" />
            </g>
          )}

          {artworkKey === 'cushion_set' && (
            <g transform="translate(88, 88)">
              <rect x="0" y="18" width="128" height="122" rx="18" fill="#DDD3C5" stroke="#C7B9A5" strokeWidth="2" transform="rotate(-6 64 79)" />
              <rect x="96" y="10" width="128" height="124" rx="18" fill={accentTone} transform="rotate(5 160 72)" />
              <path d="M114 48 H206 M114 68 H206 M114 88 H206 M114 108 H206" stroke="#FFFFFF" strokeOpacity="0.16" strokeWidth="2" transform="rotate(5 160 72)" />
            </g>
          )}

          {artworkKey === 'desk_clock' && (
            <g transform="translate(120, 62)">
              <circle cx="80" cy="84" r="76" fill="#0F2942" />
              <circle cx="80" cy="84" r="66" fill="#FFFFFF" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1="80"
                  y1="26"
                  x2="80"
                  y2={deg % 90 === 0 ? '38' : '32'}
                  stroke="#0F2942"
                  strokeWidth={deg % 90 === 0 ? '3.5' : '2'}
                  transform={`rotate(${deg} 80 84)`}
                />
              ))}
              <line x1="80" y1="84" x2="80" y2="48" stroke="#0F2942" strokeWidth="4" strokeLinecap="round" />
              <line x1="80" y1="84" x2="112" y2="96" stroke="#0F2942" strokeWidth="3" strokeLinecap="round" />
              <line x1="80" y1="84" x2="54" y2="116" stroke={accentTone} strokeWidth="2" strokeLinecap="round" />
              <circle cx="80" cy="84" r="4.5" fill={accentTone} />
            </g>
          )}

          {artworkKey === 'cleanser' && (
            <g transform="translate(152, 54)">
              <rect x="34" y="0" width="28" height="14" rx="4" fill="#0F2942" />
              <rect x="44" y="14" width="8" height="22" fill="#0F2942" />
              <path d="M48 6 H74" stroke="#0F2942" strokeWidth="6" strokeLinecap="round" />
              <rect x="14" y="36" width="68" height="138" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
              <rect x="22" y="64" width="52" height="72" rx="4" fill="#F0FDFA" />
              <rect x="30" y="78" width="36" height="4" rx="2" fill={accentTone} />
              <rect x="30" y="90" width="28" height="3" rx="1.5" fill="#0F2942" opacity="0.4" />
              <rect x="30" y="98" width="32" height="3" rx="1.5" fill="#0F2942" opacity="0.25" />
            </g>
          )}

          {artworkKey === 'sunscreen' && (
            <g transform="translate(148, 56)">
              <path d="M22 10 H82 L76 138 H28 Z" fill="#FFFBEB" stroke="#E5E7EB" strokeWidth="2" />
              <rect x="22" y="6" width="60" height="10" rx="2" fill="#FDE68A" />
              <rect x="34" y="138" width="36" height="28" rx="4" fill={accentTone} />
              <rect x="34" y="42" width="36" height="6" rx="2" fill="#0F2942" />
              <rect x="34" y="56" width="28" height="3" rx="1.5" fill={accentTone} />
              <circle cx="52" cy="96" r="14" fill="#FDE68A" opacity="0.7" />
              <circle cx="52" cy="96" r="7" fill={accentTone} opacity="0.85" />
            </g>
          )}

          {artworkKey === 'perfume' && (
            <g transform="translate(146, 56)">
              <rect x="38" y="8" width="32" height="28" rx="4" fill={accentTone} />
              <rect x="46" y="36" width="16" height="14" fill="#94A3B8" />
              <rect x="12" y="50" width="84" height="118" rx="10" fill="#FFFFFF" fillOpacity="0.9" stroke="#CBD5E1" strokeWidth="2.5" />
              <rect x="18" y="88" width="72" height="74" rx="6" fill="#E6EDF5" />
              <rect x="26" y="70" width="56" height="68" rx="3" fill="#FFFFFF" stroke="#E2E8F0" />
              <rect x="34" y="88" width="40" height="4" rx="2" fill={accentTone} />
              <rect x="38" y="100" width="32" height="3" rx="1.5" fill="#64748B" />
              <rect x="42" y="114" width="24" height="2" rx="1" fill="#EA580C" />
            </g>
          )}

          {/* Fallback silhouettes if a photo ever fails to load */}
          {(artworkKey === 'headphones' ||
            artworkKey === 'smartwatch' ||
            artworkKey === 'overshirt' ||
            artworkKey === 'vase_lamp' ||
            artworkKey === 'serum_jar') && (
            <g transform="translate(152, 74)">
              <rect x="0" y="0" width="96" height="130" rx="16" fill={accentTone} opacity="0.92" />
              <rect x="16" y="20" width="64" height="58" rx="8" fill="#FFFFFF" opacity="0.18" />
              <rect x="22" y="94" width="52" height="6" rx="3" fill="#EA580C" />
              <rect x="30" y="108" width="36" height="4" rx="2" fill="#FFFFFF" opacity="0.5" />
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

export function ProductVisual({
  imageUrl,
  artworkKey,
  accentTone,
  alt,
  className = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (imageUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#F4F6F9] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F4F6F9] ${className}`}>
      <StudioArtwork artworkKey={artworkKey} accentTone={accentTone} />
    </div>
  );
}
