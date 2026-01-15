/* eslint-disable */
'use client';
import { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { useParams } from 'next/navigation';

export default function CameraPreviewPage() {
  const { cameraId } = useParams() as { cameraId: string };
  const id = Number(cameraId);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let hls: Hls | null = null;
    let mounted = true;

    (async () => {
      setLoading(true);
      try {
        const res = await CameraDeviceService.startStream(id);
        if (!mounted) return;

        const video = videoRef.current;
        if (!video) return;

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = res.url;
          await video.play();
          setLoading(false);
          return;
        }

        if (Hls.isSupported()) {
          hls = new Hls({
            lowLatencyMode: true,
            backBufferLength: 30,
          });
          hls.loadSource(res.url);
          hls.attachMedia(video);
          hls.on(Hls.Events.MANIFEST_PARSED, async () => {
            try {
              await video.play();
            } catch {}
            setLoading(false);
          });
          return;
        }

        toasts.error('HLS is not supported in this browser');
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
      if (hls) hls.destroy();
    };
  }, [id]);

  return (
    <div className="min-h-[calc(100vh-80px)] w-full bg-white rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h1 className="text-lg font-semibold text-gray-800">Camera Live Preview</h1>
        <div className="text-sm text-gray-500">Camera ID: {id}</div>
      </div>

      <div className="w-full aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center">
        <video ref={videoRef} className="w-full h-full object-contain" controls muted playsInline />
      </div>

      {loading && <div className="mt-3 text-sm text-gray-500">Starting stream...</div>}
    </div>
  );
}
