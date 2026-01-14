'use client';

import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Tag } from 'antd';

export enum CameraHealth {
  LOADING = 'loading',
  LIVE = 'live',
  BUFFERING = 'buffering',
  OFFLINE = 'offline',
  INACTIVE = 'inactive',
}

interface Props {
  src: string;
  onLive?: () => void;
  onError?: () => void;
  onLatency?: (ms: number) => void;
}

export default function HlsPlayer({ src, onLive, onError, onLatency }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const restartTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [health, setHealth] = useState<CameraHealth>(CameraHealth.LOADING);
  const [latency, setLatency] = useState<number | null>(null);
  const [visible, setVisible] = useState(true);
  const [restartKey, setRestartKey] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.25,
    });

    if (containerRef.current) observer.observe(containerRef.current);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || !visible) {
      Promise.resolve().then(() => setHealth(CameraHealth.INACTIVE));
      hlsRef.current?.destroy();
      hlsRef.current = null;
      return;
    }

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.controls = true;

    Promise.resolve().then(() => setHealth(CameraHealth.LOADING));

    if (Hls.isSupported()) {
      const hls = new Hls({
        lowLatencyMode: true,
        liveSyncDurationCount: 3,
      });

      hlsRef.current = hls;
      hls.attachMedia(video);
      hls.loadSource(src);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setHealth(CameraHealth.LIVE);
        onLive?.();
      });

      hls.on(Hls.Events.FRAG_LOADING, () => {
        setHealth(CameraHealth.BUFFERING);
      });

      hls.on(Hls.Events.FRAG_BUFFERED, () => {
        setHealth(CameraHealth.LIVE);
        if (video.duration && video.currentTime) {
          const ms = Math.max(0, Math.floor((video.duration - video.currentTime) * 1000));
          setLatency(ms);
          onLatency?.(ms);
        }
      });

      hls.on(Hls.Events.STALL_RESOLVED, () => {
        setHealth(CameraHealth.LIVE);
        onLive?.();
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (!data.fatal) return;

        switch (data.type) {
          case Hls.ErrorTypes.NETWORK_ERROR:
            hls.startLoad();
            break;

          case Hls.ErrorTypes.MEDIA_ERROR:
            hls.recoverMediaError();
            break;

          default:
            setHealth(CameraHealth.OFFLINE);
            onError?.();

            if (!restartTimerRef.current) {
              restartTimerRef.current = setTimeout(() => {
                restartTimerRef.current = null;
                setRestartKey(k => k + 1);
              }, 3000);
            }
            break;
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [src, visible, restartKey, onLive, onError, onLatency]);

  const healthMap = {
    live: { color: 'green', label: 'LIVE' },
    buffering: { color: 'gold', label: 'BUFFERING' },
    loading: { color: 'blue', label: 'LOADING' },
    offline: { color: 'red', label: 'OFFLINE' },
    inactive: { color: 'default', label: 'INACTIVE' },
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black rounded-lg overflow-hidden">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        controls
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
      />

      <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        <Tag color={healthMap[health].color}>{healthMap[health].label}</Tag>

        {latency !== null && health === CameraHealth.LIVE && <Tag color="blue">{latency} ms</Tag>}
      </div>
    </div>
  );
}
