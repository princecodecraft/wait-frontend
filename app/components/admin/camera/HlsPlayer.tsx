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
}

export default function HlsPlayer({ src, onLive, onError }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const restartTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [health, setHealth] = useState<CameraHealth>(CameraHealth.LOADING);
  // Latency state removed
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
        // Performance optimizations
        maxBufferLength: 10, // Limit buffer to 10 seconds
        maxMaxBufferLength: 20,
        enableWorker: true, // Offload to worker thread if possible
        lowLatencyMode: true,
        backBufferLength: 10,
        liveSyncDurationCount: 3,
        startLevel: -1, // Auto start level
        capLevelToPlayerSize: true, // Limit quality to player size

        // Error Recovery & Stability
        manifestLoadingMaxRetry: 10,
        manifestLoadingRetryDelay: 1000,
        fragLoadingMaxRetry: 10,
        fragLoadingRetryDelay: 1000,
        levelLoadingMaxRetry: 10,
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
          // Latency update removed
        }
      });

      hls.on(Hls.Events.STALL_RESOLVED, () => {
        setHealth(CameraHealth.LIVE);
        onLive?.();
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              console.warn('HLS Network Error, recovering...', data);
              hls.startLoad();
              break;

            case Hls.ErrorTypes.MEDIA_ERROR:
              console.warn('HLS Media Error, recovering...', data);
              hls.recoverMediaError();
              break;

            default:
              console.error('HLS Fatal Error', data);
              setHealth(CameraHealth.OFFLINE);
              onError?.();

              // Auto-restart logic
              if (!restartTimerRef.current) {
                restartTimerRef.current = setTimeout(() => {
                  restartTimerRef.current = null;
                  setRestartKey(k => k + 1);
                }, 5000);
              }
              break;
          }
        } else {
          // Non-fatal errors (like 404 on a segment), try to continue
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            console.log('Non-fatal network error, continuing...', data);
            setHealth(CameraHealth.BUFFERING); // Show buffering/reconnecting UI

            // Check if it's a 404 (Not Found)
            if (data.response?.code === 404) {
              console.warn('Stream 404 Not Found, attempting full restart...');
              if (!restartTimerRef.current) {
                restartTimerRef.current = setTimeout(() => {
                  restartTimerRef.current = null;
                  setRestartKey(k => k + 1);
                }, 3000);
              }
            }
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = src;
    }

    return () => {
      hlsRef.current?.destroy();
      hlsRef.current = null;
    };
  }, [src, visible, restartKey, onLive, onError]);

  const healthMap = {
    live: { color: 'green', label: 'LIVE' },
    buffering: { color: 'gold', label: 'RECONNECTING...' }, // Updated label
    loading: { color: 'blue', label: 'LOADING' },
    offline: { color: 'red', label: 'OFFLINE' },
    inactive: { color: 'default', label: 'INACTIVE' },
  };

  return (
    <div ref={containerRef} className="relative w-full h-full bg-black overflow-hidden">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        controls
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
      />

      <div className="absolute top-2 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        <Tag color={healthMap[health].color}>{healthMap[health].label}</Tag>

        {/* Latency removed */}
      </div>
    </div>
  );
}
