/* eslint-disable */

'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import debounce from 'lodash/debounce';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { isCanceledError } from '@/lib/error-handler';

export interface CameraMapperItem {
  id: number;
  deviceCode: string;
  deviceName: string;
  location: string | null;
  deviceStatus: string;
  isActive: boolean;
  warehouseId: number | null;
}

interface CameraMapperProps {
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  warehouseId?: number | null;
}

export const CameraMapper = ({
  value,
  onChange,
  disabled = false,
  warehouseId,
}: CameraMapperProps) => {
  const router = useRouter();
  const [cameras, setCameras] = useState<CameraMapperItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const abortRef = useRef<AbortController | null>(null);

  const selectedSet = useMemo(() => new Set(value), [value]);

  const fetchCameras = async (q?: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const res = await CameraDeviceService.fetchAssignableCameras(
        {
          limit: 0,
          page: 1,
          search: q ?? '',
          warehouseId: warehouseId ?? undefined,
          onlyActive: true,
        },
        controller.signal,
      );

      const list: CameraMapperItem[] = (res.data || []).map((d: any) => ({
        id: Number(d.id),
        deviceCode: String(d.deviceCode || ''),
        deviceName: String(d.deviceName || ''),
        location: d.location ?? null,
        deviceStatus: String(d.deviceStatus || 'Unknown'),
        isActive: !!d.isActive,
        warehouseId: d.warehouseId ?? null,
      }));

      setCameras(list);
    } catch (e: any) {
      if (!isCanceledError(e)) {
        handleApiError(e, toasts);
      }
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useMemo(
    () =>
      debounce(async (q: string) => {
        await fetchCameras(q);
      }, 300),
    [warehouseId],
  );

  useEffect(() => {
    fetchCameras('');
    return () => {
      abortRef.current?.abort();
      debouncedSearch.cancel();
    };
  }, [warehouseId]);

  const filteredCameras = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return cameras;
    return cameras.filter(
      c =>
        c.deviceCode.toLowerCase().includes(s) ||
        c.deviceName.toLowerCase().includes(s) ||
        (c.location || '').toLowerCase().includes(s),
    );
  }, [cameras, search]);

  useEffect(() => {
    debouncedSearch(search);
  }, [search]);

  const toggleCamera = (id: number) => {
    if (disabled) return;
    const key = String(id);
    const newSet = new Set(selectedSet);
    if (newSet.has(key)) newSet.delete(key);
    else newSet.add(key);
    onChange(Array.from(newSet));
  };

  const handleSelectAll = () => {
    if (disabled) return;
    if (selectedSet.size === cameras.length) {
      onChange([]);
    } else {
      onChange(cameras.map(c => String(c.id)));
    }
  };

  const openPreview = (cameraId: number) => {
    router.push(`/admin/cameras/${cameraId}/preview`);
  };

  return (
    <div className="mb-6 mt-6 rounded-xl border border-app-default bg-app-surface p-6 shadow-theme-xs">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h3 className="text-lg font-semibold text-[var(--color-app-text-primary)]">
            Map Surveillance Cameras
          </h3>
          <p className="text-sm text-app-muted">Select cameras to link with this warehouse</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <input
              type="text"
              placeholder={loading ? 'Loading cameras...' : 'Search camera...'}
              disabled={disabled}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full md:w-64 pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-[var(--color-app-primary)] outline-none text-sm disabled:bg-app-elevated"
            />
            <span className="absolute left-3 top-2.5 text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
          </div>
          <button
            type="button"
            onClick={handleSelectAll}
            disabled={disabled || loading}
            className="text-app-primary hover:text-[var(--color-app-secondary)] text-sm font-semibold whitespace-nowrap disabled:text-gray-400"
          >
            {selectedSet.size === cameras.length && cameras.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
        {filteredCameras.map(cam => {
          const isSelected = selectedSet.has(String(cam.id));
          const isOnline = String(cam.deviceStatus).toLowerCase() === 'online';

          return (
            <div
              key={cam.id}
              onClick={() => toggleCamera(cam.id)}
              className={`relative p-4 rounded-xl border-2 transition-all duration-200 group ${
                disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
              } ${
                isSelected
                  ? 'border-app-primary bg-app-elevated'
                  : 'border-app-default bg-app-elevated hover:border-app-strong'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    openPreview(cam.id);
                  }}
                  className="rounded-lg border border-transparent bg-app-surface p-2 text-[var(--color-app-text-subtle)] shadow-sm transition-all hover:border-app-default hover:text-app-primary"
                  title="Preview Stream"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>

                <div
                  className={`flex h-5 w-5 items-center justify-center rounded border ${isSelected ? 'border-app-primary bg-app-primary' : 'border-app-strong bg-app-surface'}`}
                >
                  {isSelected && (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 text-white"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
              </div>

              <h4 className="font-bold text-[var(--color-app-text-primary)] text-sm">
                {cam.deviceCode}
              </h4>
              <p className="text-xs text-app-muted">{cam.location || cam.deviceName}</p>

              <div className="mt-2 flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${isOnline ? 'bg-[var(--color-app-status-success)]' : 'bg-[var(--color-app-status-danger)]'}`}
                ></span>
                <span
                  className={`text-[10px] uppercase font-bold ${isOnline ? 'text-[var(--color-app-status-success)]' : 'text-[var(--color-app-status-danger)]'}`}
                >
                  {cam.deviceStatus || 'Unknown'}
                </span>
              </div>
            </div>
          );
        })}

        {!loading && filteredCameras.length === 0 && (
          <div className="col-span-full text-center py-8 text-app-muted">No cameras found.</div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t flex justify-between items-center">
        <span className="text-sm font-medium text-[var(--color-app-secondary)]">
          {selectedSet.size} Cameras Selected
        </span>
      </div>
    </div>
  );
};
