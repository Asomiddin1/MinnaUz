'use client';

import * as React from 'react';
import Image from 'next/image';

export type KitsunePose =
  | 'idle'
  | 'wave'
  | 'explain'
  | 'think'
  | 'happy'
  | 'sad'
  | 'dance'
  | 'sleep'
  | 'run'
  | 'celebrate';

export interface KitsuneProps {
  size?: number;
  pose?: KitsunePose;
  className?: string;
  alt?: string;
}

const KITSUNE_IMAGE_SRC = '/assets/kitsune/kitsune-main.png';

export function Kitsune({
  size = 186,
  pose = 'idle',
  className = '',
  alt = 'Kitsune-sensei',
}: KitsuneProps) {
  const [missing, setMissing] = React.useState(false);

  if (missing) {
    return null;
  }

  return (
    <Image
      src={KITSUNE_IMAGE_SRC}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      data-pose={pose}
      draggable={false}
      onError={() => setMissing(true)}
      style={{ width: size, height: size }}
      className={`object-contain shrink-0 select-none pointer-events-none ${className}`}
    />
  );
}
