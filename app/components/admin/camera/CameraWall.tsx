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
  const [latency, setLatency] = useState<number | null>(null);

  const isOnline = useOnlineStatus();

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const visibleCameras = cameras.slice(0, gridView * gridView);

  const openModal = (camera: CameraData) => {
    setStreamError(false);
    setLatency(null);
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
    <div className="w-full border bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 rounded-xl p-4">
      {/* HEADER */}
      <div
        className="
    mb-6 rounded-2xl border border-gray-200 dark:border-gray-800
    bg-white dark:bg-gray-900 shadow-sm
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
            <h3 className="text-lg md:text-xl font-semibold text-gray-800 dark:text-gray-100">
              Live Camera Monitoring
            </h3>
            <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
              Real-time feeds from warehouses
            </p>
          </div>

          {/* CENTER : COUNT */}
          <div
            className="
          self-start md:self-center
          text-xs font-medium
          text-gray-700 dark:text-gray-300
          bg-gray-100 dark:bg-gray-800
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
              className="flex w-full sm:w-auto rounded-lg border overflow-hidden
          bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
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
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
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
                  className={`absolute top-2 left-2 flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full backdrop-blur ${
                    isLive ? 'bg-red-600/90 text-white' : 'bg-gray-700/90 text-gray-200'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isLive ? 'bg-white animate-pulse' : 'bg-gray-400'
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
              <div className="bg-white dark:bg-gray-900 px-3 py-2 text-xs flex justify-between items-center">
                <span className="font-semibold text-gray-800 dark:text-gray-100 truncate">
                  {camera.camera}
                </span>
                <span className="text-gray-500 dark:text-gray-400 truncate">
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
      border border-dashed border-gray-300 dark:border-gray-700
      bg-gradient-to-br from-gray-50 to-gray-100
      dark:from-gray-800 dark:to-gray-900
      hover:border-blue-500 hover:shadow-md
      transition
    "
          >
            {/* BODY */}
            <div className="aspect-video flex flex-col items-center justify-center gap-2">
              <div
                className="
          h-12 w-12 rounded-full
          flex items-center justify-center
          bg-blue-50 text-blue-600
          dark:bg-blue-900/30 dark:text-blue-400
        "
              >
                <VideoCameraOutlined className="text-xl" />
              </div>

              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                No Camera Connected
              </span>

              <span className="text-xs text-gray-400">Slot Available</span>
            </div>

            {/* FOOTER */}
            <div
              className="
        px-3 py-2 text-xs
        flex items-center justify-between
        bg-white/60 dark:bg-black/30
        backdrop-blur
      "
            >
              <span className="italic text-gray-400">Empty Slot</span>

              {/* CTA (future ready) */}
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {isModalOpen && selectedCamera && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* BACKDROP */}
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeModal} />

          {/* MODAL */}
          <div className="relative z-10 w-full max-w-6xl mx-4 bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden">
            {/* HEADER */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                  {selectedCamera.camera}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {selectedCamera.warehouse}
                </p>
              </div>

              {/* CLOSE */}
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
              >
                ✕
              </button>
            </div>

            {/* VIDEO BODY */}
            <div className="p-4">
              <div className="relative aspect-video bg-black rounded-xl overflow-hidden">
                {/* LIVE VIDEO */}
                {isOnline && selectedCamera.videoURL && !streamError && (
                  <HlsPlayer
                    key={selectedCamera.id}
                    src={selectedCamera.videoURL}
                    onLive={() => setStreamError(false)}
                    onError={() => setStreamError(true)}
                    onLatency={ms => setLatency(ms)}
                  />
                )}

                {/* 🔴 LIVE / OFFLINE BADGE */}
                <div
                  className="absolute top-3 left-3 z-10 flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-medium backdrop-blur
            bg-black/60 text-white"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      isOnline && !streamError ? 'bg-red-500 animate-pulse' : 'bg-gray-400'
                    }`}
                  />
                  {isOnline && !streamError ? 'LIVE' : 'OFFLINE'}
                </div>

                {/* 📶 LATENCY */}
                {isOnline && !streamError && latency !== null && (
                  <div className="absolute top-3 left-[90px] z-10 px-2 py-1 rounded bg-black/60 text-[11px] text-white">
                    Latency ~ {latency} ms
                  </div>
                )}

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
