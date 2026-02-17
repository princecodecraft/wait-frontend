'use client';

import { useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import SelectInput from '@/components/common/form/SelectInput';
import HlsPlayer from '@/components/admin/camera/HlsPlayer';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import {
  VideoCameraOutlined,
  DatabaseOutlined,
  PlayCircleOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Warehouse } from '@/services/warehouse/warehouse.service';

export interface CameraData {
  id: number;
  warehouse: string;
  camera: string;
  videoURL?: string;
}

interface CameraWallProps {
  cameras: CameraData[];
  warehouses: Warehouse[];
  selectedWarehouseId: number | null;
  onWarehouseChange: (id: number) => void;
}

interface CameraGridItemProps {
  camera: CameraData;
  mounted: boolean;
  isOnline: boolean;
  shouldAutoPlay: boolean;
}

const CameraGridItem = ({ camera, mounted, isOnline, shouldAutoPlay }: CameraGridItemProps) => {
  const isLive = mounted && isOnline && camera.videoURL;
  const [forcePlay, setForcePlay] = useState(false);
  const isPlaying = isLive && (shouldAutoPlay || forcePlay);

  return (
    <div className="group relative overflow-hidden bg-black transition-all duration-700">
      <div
        className={`relative aspect-video overflow-hidden transition-all duration-500 ${isLive ? 'ring-1 ring-inset ring-white/20 group-hover:ring-[var(--color-app-primary)]/60' : ''}`}
      >
        {mounted && isPlaying && <HlsPlayer src={camera.videoURL!} />}

        {mounted && !isPlaying && isLive && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer z-20 transition-all duration-500 opacity-80 hover:opacity-100"
            onClick={e => {
              e.stopPropagation();
              setForcePlay(true);
            }}
          >
            <div className="rounded-full bg-white/10 p-6 backdrop-blur-xl border border-white/20 transform transition-all duration-700 group-hover:scale-110 group-hover:bg-white/20 shadow-2xl">
              <PlayCircleOutlined className="text-4xl text-white/90" />
            </div>
          </div>
        )}

        {!mounted && <div className="absolute inset-0 bg-gray-900" />}

        {/* PANORAMIC METADATA - PERSISTENT BOTTOM */}
        <div className="absolute inset-x-0 bottom-0 z-30 transition-all duration-500 pointer-events-none">
          <div className="bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16">
            <h4 className="truncate font-black text-white text-sm tracking-tight mb-1 drop-shadow-lg">
              {camera.camera}
            </h4>
            <div className="flex items-center gap-2 text-[9px] font-black text-white/90 uppercase tracking-[0.2em] mb-2">
              <div className="h-1.5 w-1.5 rounded-full bg-[var(--color-app-primary)] shadow-[0_0_8px_var(--color-app-primary)]"></div>
              <span className="truncate">{camera.warehouse}</span>
            </div>
          </div>
        </div>

        {/* HIGH-CONTRAST STATUS BADGE */}
        <div className="absolute top-4 left-4 z-30">
          <div className="flex items-center gap-2 rounded-lg border border-white/20 bg-black/60 px-3 py-2 text-[8px] font-black text-white backdrop-blur-md tracking-[0.2em] shadow-xl">
            <div className={`relative flex h-2 w-2`}>
              {isLive && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-90"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${isLive ? 'bg-red-500 shadow-[0_0_12px_rgba(239,68,68,1)]' : 'bg-white/40'}`}
              ></span>
            </div>
            {isLive ? 'LIVE FEED' : 'SIGNAL LOST'}
          </div>
        </div>

        {!isLive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-950/60 text-white/40 gap-3 z-10 transition-all duration-500 group-hover:bg-gray-950/40">
            <VideoCameraOutlined className="text-5xl opacity-30 animate-pulse" />
            <span className="text-[10px] font-black tracking-[0.4em] uppercase opacity-70">
              Link Terminated
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function CameraWall({
  cameras,
  warehouses,
  selectedWarehouseId,
  onWarehouseChange,
}: CameraWallProps) {
  const [gridView, setGridView] = useState<2 | 3 | 4 | 5>(2);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const isOnline = useOnlineStatus();

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const filteredCameras = cameras.filter(
    cam =>
      cam.camera.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cam.warehouse.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const totalSlots = gridView * gridView;
  const dummyCount = Math.max(0, totalSlots - filteredCameras.length);
  const dummyCameras = Array.from({ length: dummyCount });

  return (
    <div className="w-full bg-white border border-app-default overflow-hidden shadow-theme-sm dark:bg-gray-800 dark:border-gray-800">
      <div className="p-8 pb-0">
        <div className="mb-6 space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[var(--color-app-primary)] mb-0.5">
                <PlayCircleOutlined className="text-xl" />
                <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80 dark:text-gray-400">
                  All Warehouse Wall
                </span>
              </div>
              <h2 className="text-2xl font-black text-app-primary md:text-3xl tracking-tight leading-none uppercase dark:text-white">
                Live Monitoring Wall
              </h2>
              <p className="text-xs text-app-muted font-bold tracking-widest uppercase dark:text-gray-400">
                <span className="text-app-primary">{filteredCameras.length}</span> Active Stream
                Nodes
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 bg-gray-100/50 p-1.5 border border-app-default shadow-inner dark:bg-gray-700/50 dark:border-gray-600">
                {[2, 3, 4, 5].map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setGridView(size as 2 | 3 | 4 | 5)}
                    className={`
                      px-4 py-2 text-[10px] font-black tracking-widest transition-all duration-300
                      ${
                        gridView === size
                          ? 'bg-white text-app-primary shadow-sm border border-app-default dark:bg-gray-600 dark:text-white dark:border-gray-500'
                          : 'text-app-muted hover:text-app-primary dark:text-gray-400 dark:hover:text-white'
                      }
                    `}
                  >
                    {size}×{size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t border-app-default pt-6 dark:border-gray-700">
            <div className="relative w-full sm:flex-1 max-w-md">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-app-muted pointer-events-none dark:text-gray-400">
                <SearchOutlined className="text-lg" />
              </div>
              <input
                type="text"
                placeholder="SEARCH BY CAMERA NAME OR WAREHOUSE..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-12 pr-4 border border-app-default rounded-2xl bg-gray-50/30 text-[11px] font-black tracking-[0.1em] focus:outline-none focus:ring-4 focus:ring-app-primary/5 transition-all placeholder:text-gray-300 uppercase dark:bg-gray-900 dark:border-gray-700 dark:text-white dark:placeholder-gray-500"
              />
            </div>

            <div className="w-full sm:w-[260px]">
              <Formik
                initialValues={{ warehouse: selectedWarehouseId }}
                enableReinitialize
                onSubmit={() => {}}
              >
                {({ setFieldValue }) => (
                  <Form>
                    <SelectInput
                      name="warehouse"
                      label=""
                      options={[
                        { label: 'All Warehouses', value: 0 },
                        ...warehouses.map(w => ({
                          label: w.warehouseName,
                          value: w.id,
                        })),
                      ]}
                      onChange={val => {
                        const id = Number(val);
                        setFieldValue('warehouse', id);
                        onWarehouseChange(id);
                      }}
                    />
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>

      {/* PANORAMIC GRID - SEAMLESS MATRIX */}
      <div
        className={`
          grid bg-app-default gap-[1px] border-t border-app-default dark:bg-gray-900 dark:border-gray-700
          grid-cols-1
          sm:grid-cols-2
          ${gridView >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}
          ${gridView >= 4 ? 'xl:grid-cols-4' : gridView === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'}
          ${gridView === 5 ? '2xl:grid-cols-5' : ''}
        `}
      >
        {filteredCameras.slice(0, totalSlots).map((camera, index) => {
          const MAX_CONCURRENT_PLAYERS = 16;
          const shouldAutoPlay = index < MAX_CONCURRENT_PLAYERS;

          return (
            <CameraGridItem
              key={camera.id}
              camera={camera}
              mounted={mounted}
              isOnline={isOnline}
              shouldAutoPlay={shouldAutoPlay}
            />
          );
        })}

        {/* VIBRANT DUMMY SLOTS */}
        {dummyCameras.map((_, idx) => (
          <div
            key={`dummy-${idx}`}
            className="group relative overflow-hidden bg-gray-50 flex flex-col transition-all duration-500 hover:bg-white dark:bg-gray-900 dark:hover:bg-gray-800"
          >
            <div className="aspect-video flex flex-col items-center justify-center gap-4 p-4 border border-white/60 ring-1 ring-inset ring-black/10 opacity-60 group-hover:opacity-100 transition-opacity dark:border-gray-700 dark:ring-white/10">
              <div className="relative">
                <div className="h-12 w-12 flex items-center justify-center rounded-full bg-white text-app-primary border border-app-default shadow-md transition-transform duration-700 group-hover:rotate-180 dark:bg-gray-800 dark:border-gray-600 dark:text-app-primary">
                  <VideoCameraOutlined className="text-lg" />
                </div>
                <div className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-app-primary rounded-full border-2 border-white shadow-sm dark:border-gray-800"></div>
              </div>
              <div className="text-center">
                <p className="text-[9px] uppercase font-black text-app-primary tracking-[0.4em] mb-1 dark:text-gray-400">
                  Node Available
                </p>
                <div className="h-[2px] w-10 bg-[var(--color-app-primary)]/20 mx-auto rounded-full group-hover:w-16 transition-all duration-500 dark:bg-gray-700"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
