'use client';

import { useEffect, useState } from 'react';
import { Modal } from 'antd';
import { Formik, Form } from 'formik';
import SelectInput from '@/components/common/form/SelectInput';
import HlsPlayer from '@/components/admin/camera/HlsPlayer';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { VideoCameraOutlined, PlusOutlined } from '@ant-design/icons';

export interface CameraData {
  id: number;
  warehouse: string;
  camera: string;
  videoURL?: string;
}

interface CameraWallProps {
  cameras: CameraData[];
}

export default function CameraWall({ cameras }: CameraWallProps) {
  const [gridView, setGridView] = useState<2 | 3 | 4>(2);
  const [selectedCamera, setSelectedCamera] = useState<CameraData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [streamError, setStreamError] = useState(false);
  // Latency state removed

  const isOnline = useOnlineStatus();

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const visibleCameras = cameras.slice(0, gridView * gridView);

  const openModal = (camera: CameraData) => {
    setStreamError(false);
    // Latency reset removed
    setSelectedCamera(camera);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCamera(null);
  };
  const totalSlots = gridView * gridView;
  const dummyCount = Math.max(0, totalSlots - visibleCameras.length);
  const dummyCameras = Array.from({ length: dummyCount });

  return (
    <div className="w-full rounded-xl border border-app-default bg-app-surface p-4">
      {/* HEADER */}
      <div
        className="
    mb-6 rounded-2xl border border-app-default
    bg-app-surface shadow-theme-xs
  "
      >
        <div
          className="
        flex flex-col gap-4 p-4
        md:flex-row md:items-center md:justify-between
      "
        >
          {/* LEFT : TITLE */}
          <div className="flex flex-col">
            <h3 className="text-lg font-semibold text-[var(--color-app-text-primary)] md:text-xl">
              Live Camera Monitoring
            </h3>
            <p className="text-xs text-app-muted md:text-sm">
              Real-time feeds from warehouses
            </p>
          </div>

          {/* CENTER : COUNT */}
          <div
            className="
          self-start md:self-center
          text-xs font-medium
          text-app-muted
          bg-app-elevated
          px-3 py-1.5 rounded-full
        "
          >
            Showing <span className="font-semibold">{visibleCameras.length}</span> cameras
          </div>

          {/* RIGHT : CONTROLS */}
          <div
            className="
          flex flex-col gap-3 w-full
          sm:flex-row sm:items-center sm:w-auto
        "
          >
            {/* GRID SWITCH */}
            <div
              className="flex w-full overflow-hidden rounded-lg border border-app-default bg-app-elevated sm:w-auto"
            >
              {[2, 3, 4].map(size => (
                <button
                  key={size}
                  onClick={() => setGridView(size as 2 | 3 | 4)}
                  className={`
                flex-1 sm:flex-none
                px-4 py-2 text-sm font-medium transition
                ${
                  gridView === size
                    ? 'bg-blue-light-700 text-[var(--color-app-text-inverse)]'
                    : 'text-app-muted hover:bg-app-surface'
                }
              `}
                >
                  {size}×{size}
                </button>
              ))}
            </div>

            {/* FILTER */}
            <div className="w-full sm:w-[180px]">
              <Formik initialValues={{ duration: '' }} onSubmit={() => {}}>
                <Form>
                  <SelectInput
                    name="duration"
                    label=""
                    options={[
                      { label: 'Last 15 minutes', value: '15min' },
                      { label: 'Last 30 minutes', value: '30min' },
                      { label: 'Last 1 hour', value: '1hour' },
                      { label: 'Last 2 hours', value: '2hour' },
                    ]}
                  />
                </Form>
              </Formik>
            </div>
          </div>
        </div>
      </div>

      {/* ================= GRID ================= */}
      <div
        className={`
          grid gap-4
          grid-cols-1
          sm:grid-cols-2
          md:grid-cols-2
          ${gridView >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}
          ${gridView === 4 ? 'xl:grid-cols-4' : gridView === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'}
        `}
      >
        {visibleCameras.map(camera => {
          const isLive = mounted && isOnline && camera.videoURL;

          return (
            <div
              key={camera.id}
              onClick={() => isLive && openModal(camera)}
              className="group relative rounded-2xl overflow-hidden shadow hover:shadow-xl transition cursor-pointer"
            >
              {/* VIDEO */}
              <div className="relative aspect-video bg-black">
                {mounted && isLive && <HlsPlayer src={camera.videoURL!} />}

                {!mounted && <div className="absolute inset-0 bg-black animate-pulse" />}

                {/* STATUS */}
                <span
                  className={`absolute top-2 left-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] backdrop-blur ${
                    isLive
                      ? 'bg-[var(--color-app-status-danger)]/90 text-[var(--color-app-text-inverse)]'
                      : 'bg-[var(--color-app-text-subtle)]/90 text-[var(--color-app-text-inverse)]'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLive ? 'bg-white animate-pulse' : 'bg-[var(--color-app-surface-muted)]'
                    }`}
                  />
                  {isLive ? 'LIVE' : 'OFFLINE'}
                </span>

                {!isLive && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/75 text-white text-xs">
                    Camera Offline
                  </div>
                )}
              </div>

              {/* FOOTER */}
              <div className="flex items-center justify-between bg-app-surface px-3 py-2 text-xs">
                <span className="truncate font-semibold text-[var(--color-app-text-primary)]">
                  {camera.camera}
                </span>
                <span className="truncate text-app-muted">
                  {camera.warehouse}
                </span>
              </div>
            </div>
          );
        })}
        {dummyCameras.map((_, idx) => (
          <div
            key={`dummy-${idx}`}
            className="
      group relative rounded-2xl overflow-hidden
      border border-dashed border-app-default
      bg-gradient-to-br from-app-surface-default to-app-surface-elevated
      hover:border-blue-light-500 hover:shadow-theme-sm
      transition
    "
          >
            {/* BODY */}
            <div className="aspect-video flex flex-col items-center justify-center gap-2">
              <div
                className="
          h-12 w-12 rounded-full
          flex items-center justify-center
          bg-blue-light-100 text-blue-light-700
        "
              >
                <VideoCameraOutlined className="text-xl" />
              </div>

              <span className="text-sm font-medium text-app-muted">
                No Camera Connected
              </span>

              <span className="text-xs text-[var(--color-app-text-subtle)]">Slot Available</span>
            </div>

            {/* FOOTER */}
            <div
              className="
        px-3 py-2 text-xs
        flex items-center justify-between
        bg-app-surface
        backdrop-blur
      "
            >
              <span className="italic text-[var(--color-app-text-subtle)]">Empty Slot</span>

              {/* CTA (future ready) */}
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {isModalOpen && selectedCamera && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-3 sm:items-center sm:p-4">
          {/* BACKDROP */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeModal} />

          {/* MODAL */}
          <div className="relative z-10 w-full max-w-6xl overflow-hidden rounded-2xl bg-app-surface shadow-theme-lg max-h-[calc(100vh-1.5rem)] sm:max-h-[90vh]">
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-app-default px-4 py-3 sm:px-5 sm:py-4">
              <div>
                <h3 className="text-lg font-semibold text-[var(--color-app-text-primary)]">
                  {selectedCamera.camera}
                </h3>
                <p className="text-xs text-app-muted">
                  {selectedCamera.warehouse}
                </p>
              </div>

              {/* CLOSE */}
              <button
                onClick={closeModal}
                className="text-[var(--color-app-text-subtle)] transition-colors hover:text-[var(--color-app-text-primary)]"
              >
                ✕
              </button>
            </div>

            {/* VIDEO BODY */}
            <div className="p-3 sm:p-4">
              <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
                {/* LIVE VIDEO */}
                {isOnline && selectedCamera.videoURL && !streamError && (
                  <HlsPlayer
                    key={selectedCamera.id}
                    src={selectedCamera.videoURL}
                    onLive={() => setStreamError(false)}
                    onError={() => setStreamError(true)}
                    // onLatency removed
                  />
                )}

                {/* 🔴 LIVE / OFFLINE BADGE */}
                <div
                  className="absolute top-3 left-3 z-10 flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium backdrop-blur
            bg-black/60 text-white"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isOnline && !streamError ? 'bg-error-500 animate-pulse' : 'bg-app-surface-muted'
                    }`}
                  />
                  {isOnline && !streamError ? 'LIVE' : 'OFFLINE'}
                </div>

                {/* Latency display removed */}

                {/* 🌐 INTERNET OFF */}
                {!isOnline && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white text-sm">
                    <span>No Internet Connection</span>
                    <span className="text-xs opacity-70">Please check your network</span>
                  </div>
                )}

                {/* ❌ STREAM ERROR */}
                {isOnline && streamError && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white text-sm">
                    <span>Stream Disconnected</span>
                    <span className="text-xs opacity-70">Waiting for camera feed…</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
