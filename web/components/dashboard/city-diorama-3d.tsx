'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import type { DioramaKind } from '@/lib/curriculum';

interface CityDiorama3DProps {
  kind: DioramaKind;
  cityName: string;
  japaneseName: string;
  landmark: string;
  accentColor: string;
  reducedMotion?: boolean;
}

export function CityDiorama3D({
  kind,
  cityName,
  japaneseName,
  landmark,
  accentColor,
  reducedMotion = false,
}: CityDiorama3DProps) {
  return (
    <motion.div
      animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
      transition={
        reducedMotion
          ? undefined
          : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
      }
      className="flex flex-col items-center select-none pointer-events-none"
    >
      <div className="relative h-[174px] w-[208px]">
        <svg
          viewBox="0 0 220 185"
          className="h-full w-full drop-shadow-[0_22px_32px_rgba(0,0,0,0.72)]"
          aria-hidden
        >
          <defs>
            <linearGradient id={`iso-cliff-${kind}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#111827" />
              <stop offset="100%" stopColor="#060911" />
            </linearGradient>
            <linearGradient id={`iso-deck-${kind}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26334D" />
              <stop offset="100%" stopColor="#151D2E" />
            </linearGradient>
            <radialGradient id={`iso-glow-${kind}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft Ground Halo */}
          <ellipse cx="110" cy="126" rx="88" ry="28" fill={`url(#iso-glow-${kind})`} />

          {/* 3D Floating Island Underside (Faceted Isometric Cliff) */}
          <path
            d="M28 118 L110 150 L192 118 L164 158 L110 174 L56 158 Z"
            fill={`url(#iso-cliff-${kind})`}
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M110 150 L110 174" stroke="rgba(255,255,255,0.06)" strokeWidth="1.2" />

          {/* 3D Top Deck */}
          <path
            d="M26 116 L110 86 L194 116 L110 148 Z"
            fill={`url(#iso-deck-${kind})`}
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Top Rim Thickness */}
          <path
            d="M26 116 L110 148 L194 116 L194 122 L110 154 L26 122 Z"
            fill="#0F172A"
            opacity="0.85"
          />

          {/* === CITY 3D LANDMARKS === */}
          {kind === 'tokyo-tower' && (
            <g>
              {/* Modern Shibuya/Tokyo Skyline blocks */}
              <path d="M52 114 L52 78 L68 72 L68 108 Z" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <path d="M68 72 L80 77 L80 112 L68 108 Z" fill="#0F172A" />
              <rect x="57" y="84" width="4" height="4" fill="#F5B942" opacity="0.85" />
              <rect x="57" y="93" width="4" height="4" fill="#38BDF8" opacity="0.7" />

              {/* 3D Tokyo Tower */}
              <path d="M98 120 L110 34 L122 120" fill="none" stroke="#FF5A1F" strokeWidth="3.5" strokeLinejoin="round" />
              <path d="M102 106 L118 106 M105 84 L115 84 M107 64 L113 64" stroke="#F8FAFC" strokeWidth="2.5" />
              <rect x="103" y="76" width="14" height="7" rx="1.5" fill="#FF5A1F" stroke="#F8FAFC" strokeWidth="1" />
              <circle cx="110" cy="30" r="3" fill="#F5B942" />

              {/* Senso-ji Lantern & Sakura Tree */}
              <circle cx="152" cy="96" r="14" fill="#FDA4AF" opacity="0.9" />
              <circle cx="142" cy="102" r="9" fill="#FB7185" opacity="0.85" />
              <rect x="148" y="108" width="5" height="14" fill="#475569" />
              <rect x="74" y="106" width="12" height="16" rx="5" fill="#C8372D" stroke="#F5B942" strokeWidth="1.2" />
            </g>
          )}

          {kind === 'kyoto-torii' && (
            <g>
              {/* Green Mossy Hill */}
              <path d="M58 118 Q110 74 162 118 Z" fill="#166534" opacity="0.65" />
              {/* Winding Senbon-Torii Gates */}
              {[
                { x: 128, y: 74, s: 0.65 },
                { x: 112, y: 82, s: 0.8 },
                { x: 94, y: 92, s: 0.95 },
              ].map((g, i) => (
                <g key={i} transform={`translate(${g.x}, ${g.y}) scale(${g.s})`}>
                  <rect x="-16" y="0" width="5" height="30" fill="#C8372D" />
                  <rect x="11" y="0" width="5" height="30" fill="#C8372D" />
                  <path d="M-22 -2 Q0 -8 22 -2 L20 3 Q0 -2 -20 3 Z" fill="#C8372D" />
                  <rect x="-18" y="7" width="36" height="3.5" fill="#FF5A1F" />
                </g>
              ))}
              {/* Glowing Stone Lantern */}
              <rect x="148" y="100" width="8" height="18" rx="1.5" fill="#334155" />
              <rect x="149" y="103" width="6" height="5" fill="#F5B942" />
              <path d="M144 100 L152 93 L160 100 Z" fill="#475569" />
            </g>
          )}

          {kind === 'nara-pagoda' && (
            <g>
              {/* 3D Todai-ji / 3-tier Pagoda */}
              <rect x="78" y="98" width="52" height="24" fill="#1E293B" stroke="rgba(255,255,255,0.12)" />
              <path d="M64 98 L104 82 L144 98 Z" fill="#334155" stroke="#94A3B8" strokeWidth="1" />
              <rect x="86" y="72" width="36" height="14" fill="#1E293B" />
              <path d="M72 74 L104 58 L136 74 Z" fill="#475569" stroke="#94A3B8" strokeWidth="1" />
              <path d="M82 58 L104 42 L126 58 Z" fill="#64748B" stroke="#CBD5E1" strokeWidth="1" />
              <line x1="104" y1="30" x2="104" y2="42" stroke="#F5B942" strokeWidth="2.8" />
              {/* Park Tree + Cute Nara Deer silhouette */}
              <circle cx="154" cy="100" r="13" fill="#22C55E" opacity="0.72" />
              <rect x="152" y="110" width="4" height="12" fill="#475569" />
              <ellipse cx="56" cy="112" rx="7" ry="4.5" fill="#D97706" />
              <rect x="52" y="114" width="2" height="7" fill="#B45309" />
              <rect x="58" y="114" width="2" height="7" fill="#B45309" />
              <circle cx="63" cy="106" r="3" fill="#D97706" />
            </g>
          )}

          {kind === 'osaka-bridge' && (
            <g>
              {/* Dotonbori Canal Water */}
              <path d="M46 116 L110 94 L174 116 L110 138 Z" fill="#0284C7" opacity="0.38" />
              {/* Illuminated Bridge */}
              <path d="M56 114 Q110 92 164 114" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
              {/* Neon Billboards */}
              <rect x="66" y="64" width="30" height="32" rx="4" fill="#111827" stroke="#FF5A1F" strokeWidth="2" />
              <text x="81" y="84" textAnchor="middle" fill="#FF5A1F" fontSize="11" fontWeight="bold">大阪</text>
              <rect x="104" y="54" width="38" height="38" rx="4" fill="#111827" stroke="#38BDF8" strokeWidth="2" />
              <circle cx="123" cy="70" r="8" fill="#F5B942" opacity="0.9" />
              <rect x="148" y="74" width="20" height="28" rx="3" fill="#1E293B" stroke="#22C55E" strokeWidth="1.5" />
            </g>
          )}

          {(kind === 'fuji-onsen' ||
            kind === 'sapporo-snow' ||
            kind === 'nikko-shrine' ||
            kind === 'kanazawa-garden' ||
            kind === 'miyajima-gate' ||
            kind === 'okinawa-island') && (
            <g>
              {/* 3D Snow-capped Mt. Fuji / Regional Mountain Peak */}
              <path
                d="M48 118 L92 50 L128 50 L172 118 Z"
                fill="#1E293B"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="1.4"
              />
              <path
                d="M92 50 L128 50 L141 71 L125 65 L110 75 L96 65 L79 71 Z"
                fill="#F8FAFC"
              />
              {/* Hakone Onsen Pool + Rising Steam / Lake Torii */}
              <ellipse cx="110" cy="122" rx="34" ry="10" fill="#38BDF8" opacity="0.35" stroke="#BAE6FD" strokeWidth="1.2" />
              <rect x="136" y="102" width="4" height="16" fill="#C8372D" />
              <rect x="152" y="102" width="4" height="16" fill="#C8372D" />
              <path d="M131 101 Q146 97 161 101 L159 105 Q146 101 133 105 Z" fill="#C8372D" />
              <path d="M98 110 Q102 100 98 92" stroke="#E2E8F0" strokeWidth="1.8" fill="none" opacity="0.7" strokeLinecap="round" />
              <path d="M114 112 Q118 102 114 94" stroke="#E2E8F0" strokeWidth="1.8" fill="none" opacity="0.7" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>

      {/* City Nameplate under 3D Diorama */}
      <div className="-mt-2 flex flex-col items-center rounded-2xl border border-white/[0.08] bg-[#111827]/90 px-3 py-1.5 backdrop-blur-sm shadow-lg">
        <div className="flex items-center gap-1.5">
          <span className="font-jp text-[11px] font-bold text-[#FF5A1F]">
            {japaneseName}
          </span>
          <span className="text-xs font-bold text-[#F1F5F9]">{cityName}</span>
        </div>
        <span className="text-[10px] text-[#94A3B8] max-w-[160px] truncate">{landmark}</span>
      </div>
    </motion.div>
  );
}
