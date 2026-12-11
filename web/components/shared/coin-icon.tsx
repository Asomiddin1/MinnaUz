'use client';

import * as React from 'react';

export interface CoinIconProps {
  size?: number;
  className?: string;
  dimmed?: boolean;
}

/**
 * Global MinnaUz gold coin SVG icon (#F5B942) with subtle inner ring,
 * yen mark (¥), and soft top-left specular shine.
 */
export function CoinIcon({
  size = 18,
  className = '',
  dimmed = false,
}: CoinIconProps) {
  const uid = React.useId().replace(/:/g, '');
  const gradId = `coin-grad-${uid}`;
  const rimId = `coin-rim-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${dimmed ? 'opacity-50' : ''} ${className}`}
    >
      <defs>
        <linearGradient id={gradId} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="48%" stopColor="#F5B942" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={rimId} x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* Outer gold coin body */}
      <circle
        cx="16"
        cy="16"
        r="14.2"
        fill={`url(#${gradId})`}
        stroke={`url(#${rimId})`}
        strokeWidth="1.6"
      />

      {/* Subtle inner embossed ring */}
      <circle
        cx="16"
        cy="16"
        r="10.8"
        stroke="#FFFBEB"
        strokeOpacity="0.45"
        strokeWidth="1.1"
      />

      {/* Yen (¥) mark */}
      <path
        d="M11.6 9.5L16 15.8L20.4 9.5M16 15.8V22.5M12.2 17.3H19.8M12.2 20.1H19.8"
        stroke="#78350F"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Soft top-left shine */}
      <ellipse
        cx="11.5"
        cy="9.2"
        rx="4.2"
        ry="1.8"
        transform="rotate(-28 11.5 9.2)"
        fill="#FFFFFF"
        fillOpacity="0.38"
      />
    </svg>
  );
}
