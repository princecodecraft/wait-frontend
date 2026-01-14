'use client';

import { useEffect, useRef } from 'react';
import Hls from 'hls.js';

interface Props {
  src: string;
  onLive?: () => void;
  onError?: () => void;
  onLatency?: (ms: number) => void;
}

export default function HlsPlayer({
  src,
  onLive,
  onError,
  onLatency,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    // cleanup old instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    video.muted = true;           // autoplay allow
    video.playsInline = true;
    video.autoplay = true;
    video.controls = true;

    if (Hls.isSupported()) {
      const hls = new Hls({
        lowLatencyMode: true,
        liveSyncDurationCount: 3,
      });

      hlsRef.current = hls;
      hls.attachMedia(video);
      hls.loadSource(src);

      // ✅ DO NOT call video.play() here
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        onLive?.();
      });

      hls.on(Hls.Events.FRAG_BUFFERED, (_, data) => {
        if (onLatency && data?.stats) {
          const ms = data.stats.buffering.end - data.stats.loading.start;
          onLatency(Math.max(0, Math.floor(ms)));
        }
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          onError?.();
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [src]);

  return (
    <video
      ref={videoRef}
      className="w-full h-full object-cover bg-black"
      controls
      controlsList="nodownload noplaybackrate"
      disablePictureInPicture
    />
  );
}