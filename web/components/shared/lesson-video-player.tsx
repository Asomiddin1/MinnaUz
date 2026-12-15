'use client';

import * as React from 'react';
import { Video } from 'lucide-react';
import { getResolvedVideoUrl, getYouTubeEmbedUrl } from '@/lib/video-utils';

export function LessonVideoPlayer({
  videoUrl,
  title,
  autoplay = false,
  className = '',
}: {
  videoUrl?: string | null;
  title: string;
  autoplay?: boolean;
  className?: string;
}) {
  const ytEmbed = getYouTubeEmbedUrl(videoUrl, { autoplay });
  const resolvedSrc = getResolvedVideoUrl(videoUrl);

  return (
    <div className={`relative aspect-video w-full bg-black overflow-hidden ${className}`}>
      {ytEmbed ? (
        <iframe
          src={ytEmbed}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      ) : resolvedSrc ? (
        <video
          controls
          playsInline
          autoPlay={autoplay}
          preload="metadata"
          src={resolvedSrc}
          className="h-full w-full object-contain"
        >
          Brauzeringiz ushbu videoni qoʻllab-quvvatlamaydi.
        </video>
      ) : (
        <div className="grid h-full w-full place-items-center text-white/70 text-xs p-4 text-center">
          <div className="space-y-2">
            <Video className="h-7 w-7 mx-auto opacity-70" />
            <p>Ushbu dars uchun video mavjud emas.</p>
          </div>
        </div>
      )}
    </div>
  );
}
