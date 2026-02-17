'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Spin } from 'antd';
import {
  ArrowLeftOutlined,
  SaveOutlined,
  WifiOutlined,
  GlobalOutlined,
  EnvironmentOutlined,
  SafetyCertificateOutlined,
  CodeOutlined,
  BuildOutlined,
} from '@ant-design/icons';
import { CameraDeviceService } from '@/services/cameras/camera.service';
import {
  DeviceLocationService,
  DeviceLocation,
} from '@/services/deviceLocation/deviceLocation.service';
import { CameraDevice } from '@/types/camera.types';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import NvrConnectModal from '@/components/admin/camera/NvrConnectModal';
import HlsPlayer from '@/components/admin/camera/HlsPlayer';
import { StreamingService } from '@/services/streaming/streaming.service';

const CameraDetailsPage = () => {
  const { deviceId } = useParams() as { deviceId: string };
  const router = useRouter();

  const [device, setDevice] = useState<CameraDevice | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNvrModalOpen, setIsNvrModalOpen] = useState(false);

  // Location Dropdown State
  const [deviceLocations, setDeviceLocations] = useState<DeviceLocation[]>([]);
  const [locationsLoading, setLocationsLoading] = useState(false);

  const [form, setForm] = useState({
    location: '',
    cameraMappingId: null as number | null,
    firmwareVersion: '',
    ipAddress: '',
    description: '',
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const d = await CameraDeviceService.fetchById(deviceId);
        if (!mounted) return;
        setDevice(d);
        // Map initial values
        setForm({
          location: d.location || (d as any).cameraMapping?.location || '',
          cameraMappingId: d.cameraMappingId || (d as any).cameraMapping?.id || null,
          firmwareVersion: d.firmwareVersion || (d.config as any)?.firmware || '',
          ipAddress: d.ipAddress || (d.config as any)?.ip_address || '',
          description: d.description || '',
        });
      } catch (err) {
        handleApiError(err, toasts, { router });
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [deviceId, router]);

  // Fetch Locations when Warehouse ID is available
  useEffect(() => {
    if (!device?.warehouseId) return;

    const fetchLocations = async () => {
      setLocationsLoading(true);
      try {
        const locations = await DeviceLocationService.fetchByWarehouseId(device.warehouseId!);
        setDeviceLocations(locations);
      } catch (error) {
        console.error('Failed to load locations', error);
        // Silent fail or toast? keeping silent to not annoy user if just one fails
      } finally {
        setLocationsLoading(false);
      }
    };

    fetchLocations();
  }, [device?.warehouseId]);

  const handleUpdate = async () => {
    if (!device) return;
    setSaving(true);
    try {
      await CameraDeviceService.update(device.id, {
        location: form.location || null,
        cameraMappingId: form.cameraMappingId,
        firmwareVersion: form.firmwareVersion || null,
        ipAddress: form.ipAddress || null,
        description: form.description || null,
      });
      toasts.success('Device configuration updated successfully');
      router.refresh();
    } catch (err) {
      handleApiError(err, toasts);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="flex h-[80vh] w-full items-center justify-center bg-gray-50">
        <Spin size="large" />
      </div>
    );

  if (!device) return null;

  // Extract extra details
  const manufacturer = device.manufacturer || (device.config as any)?.manufacturer || 'Unknown';
  const model = device.model || (device.config as any)?.model || 'Unknown';
  const mapping = (device as any).cameraMapping || {};
  const hlsUrl =
    (device.configStreaming as any)?.hls_url || StreamingService.getHlsUrl(device.deviceName);

  // Warehouse Media (first image)
  const warehouseImage = device.warehouse?.warehouseMedia?.[0]
    ? `https://api.indicsoft.com/${device.warehouse.warehouseMedia[0]}`
    : null;

  return (
    <div className="mx-auto min-h-screen w-full max-w-7xl animate-in fade-in zoom-in duration-300 p-4 md:p-8 bg-gray-50/50 text-[var(--color-app-text-primary)]">
      {/* --- HEADER SECTION --- */}
      <div className="mb-8 flex flex-col gap-4 border-b border-app-default pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm font-medium text-[var(--color-app-text-muted)] transition-colors hover:text-[var(--color-app-primary)]"
          >
            <ArrowLeftOutlined /> Back to Cameras
          </button>

          <div>
            <div className="flex flex-wrap items-center gap-4 mb-2">
              <h1 className="text-3xl font-bold tracking-tight text-[var(--color-app-text-primary)] md:text-5xl">
                {device.deviceName}
              </h1>

              <div
                className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide border ${
                  device.isActive
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {device.isActive ? '• ONLINE' : '• OFFLINE'}
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm text-[var(--color-app-text-muted)]">
              <span className="bg-white px-2 py-0.5 rounded border border-app-default font-mono text-xs text-[var(--color-app-text-subtle)]">
                {device.deviceCode}
              </span>
              <span className="h-1 w-1 rounded-full bg-gray-300"></span>
              <span className="capitalize text-[var(--color-app-text-primary)]">
                {manufacturer} &mdash; {model}
              </span>
              <span className="h-1 w-1 rounded-full bg-gray-300"></span>
              {typeof device.deviceType === 'object' ? device.deviceType?.value : device.deviceType}
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleUpdate}
            disabled={saving}
            className="flex items-center gap-2 rounded-2xl bg-[var(--color-app-primary)] px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[var(--color-app-primary)]/20 transition hover:bg-[var(--color-app-secondary)] active:scale-95 disabled:opacity-70 disabled:pointer-events-none"
          >
            {saving ? <Spin size="small" /> : <SaveOutlined />}
            Save Changes
          </button>
        </div>
      </div>

      {/* --- MAIN GRID --- */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT COLUMN: LIVE FEED & CONFIG */}
        <div className="lg:col-span-2 space-y-6">
          {/* VIDEO PLAYER CONTAINER */}
          <div className="group relative overflow-hidden rounded-3xl border border-app-default bg-black shadow-xl ring-1 ring-black/5">
            {/* Live Badge */}
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold text-red-600 backdrop-blur-md shadow-sm">
              <div className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></div> LIVE
            </div>

            <div className="aspect-video w-full bg-black">
              <HlsPlayer src={hlsUrl} />
            </div>
          </div>

          {/* CONFIGURATION FORM */}
          <div className="rounded-2xl border border-app-default bg-white p-6 shadow-theme-xs md:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[var(--color-brand-50)] text-[var(--color-app-primary)]">
                <CodeOutlined className="text-xl" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[var(--color-app-text-primary)]">
                  Device Configuration
                </h3>
                <p className="text-sm text-[var(--color-app-text-muted)]">
                  Update network and location settings
                </p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {/* Location Dropdown - Replaced Text Input */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-app-text-subtle)] ml-1">
                  Location
                </label>
                <div className="relative group">
                  <EnvironmentOutlined className="absolute left-4 top-3.5 text-[var(--color-app-text-muted)] group-focus-within:text-[var(--color-app-primary)] transition-colors z-10" />

                  <select
                    value={form.cameraMappingId || ''}
                    onChange={e => {
                      const val = Number(e.target.value);
                      const selectedLoc = deviceLocations.find(l => l.id === val);
                      setForm({
                        ...form,
                        cameraMappingId: val,
                        location: selectedLoc?.location || form.location, // Update label too
                      });
                    }}
                    disabled={locationsLoading}
                    className="w-full appearance-none rounded-xl border border-app-default bg-gray-50 py-3 pl-10 pr-10 text-[var(--color-app-text-primary)] placeholder-gray-400 transition hover:bg-white focus:border-[var(--color-app-primary)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[var(--color-app-primary)]/10 cursor-pointer disabled:opacity-50"
                  >
                    <option value="" disabled>
                      Select Location
                    </option>
                    {deviceLocations.map(loc => (
                      <option key={loc.id} value={loc.id}>
                        {loc.location}
                      </option>
                    ))}
                    {/* Fallback option if current ID not in list? */}
                    {!deviceLocations.find(l => l.id === form.cameraMappingId) &&
                      form.cameraMappingId && (
                        <option value={form.cameraMappingId} disabled>
                          {form.location || 'Current Location'}
                        </option>
                      )}
                  </select>

                  {/* Custom Arrow Icon */}
                  <div className="pointer-events-none absolute right-4 top-3.5 text-[var(--color-app-text-muted)] group-focus-within:text-[var(--color-app-primary)]">
                    {locationsLoading ? (
                      <Spin size="small" />
                    ) : (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M2.5 4.5L6 8L9.5 4.5"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>

              {/* IP Address */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-app-text-subtle)] ml-1">
                  IP Address
                </label>
                <div className="relative group">
                  <GlobalOutlined className="absolute left-4 top-3.5 text-[var(--color-app-text-muted)] group-focus-within:text-[var(--color-app-primary)] transition-colors z-10" />
                  <input
                    type="text"
                    value={form.ipAddress}
                    onChange={e => setForm({ ...form, ipAddress: e.target.value })}
                    className="w-full rounded-xl border border-app-default bg-gray-50 py-3 pl-10 pr-4 text-[var(--color-app-text-primary)] placeholder-gray-400 transition hover:bg-white focus:border-[var(--color-app-primary)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[var(--color-app-primary)]/10"
                    placeholder="192.168.1.100"
                  />
                </div>
              </div>

              {/* Firmware */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-app-text-subtle)] ml-1">
                  Firmware Version
                </label>
                <div className="relative group">
                  <SafetyCertificateOutlined className="absolute left-4 top-3.5 text-[var(--color-app-text-muted)] group-focus-within:text-[var(--color-app-primary)] transition-colors z-10" />
                  <input
                    type="text"
                    value={form.firmwareVersion}
                    onChange={e => setForm({ ...form, firmwareVersion: e.target.value })}
                    className="w-full rounded-xl border border-app-default bg-gray-50 py-3 pl-10 pr-4 text-[var(--color-app-text-primary)] placeholder-gray-400 transition hover:bg-white focus:border-[var(--color-app-primary)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[var(--color-app-primary)]/10"
                    placeholder="v1.0.0"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="md:col-span-2 space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--color-app-text-subtle)] ml-1">
                  Notes / Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-app-default bg-gray-50 p-4 text-[var(--color-app-text-primary)] placeholder-gray-400 transition hover:bg-white focus:border-[var(--color-app-primary)] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[var(--color-app-primary)]/10"
                  placeholder="Add extra details about this device..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: STATS & INFO */}
        <div className="space-y-6">
          {/* WAREHOUSE CARD - ENHANCED VISUALIZATION */}
          <div
            className="relative overflow-hidden rounded-2xl border border-app-default bg-white shadow-theme-xs group"
            style={
              warehouseImage
                ? {
                    backgroundImage: `url(${warehouseImage})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }
                : undefined
            }
          >
            {/* Gradient Overlay - Adaptive for text readability */}
            <div
              className={`absolute inset-0 z-0 transition duration-500 ${
                warehouseImage
                  ? 'bg-gradient-to-t from-black/90 via-black/50 to-black/20'
                  : 'bg-[var(--color-brand-50)]/30'
              }`}
            ></div>

            <div className="relative z-10 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3
                  className={`text-xs font-bold uppercase tracking-widest ${warehouseImage ? 'text-white/80' : 'text-[var(--color-app-text-subtle)]'}`}
                >
                  Warehouse
                </h3>
                <div
                  className={`p-2 rounded-lg ${warehouseImage ? 'bg-white/10 text-white backdrop-blur-sm' : 'bg-[var(--color-brand-50)] text-[var(--color-app-primary)]'}`}
                >
                  <BuildOutlined className="text-lg" />
                </div>
              </div>

              <div
                className={`text-2xl font-bold mb-1 leading-tight ${warehouseImage ? 'text-white' : 'text-[var(--color-app-text-primary)]'}`}
              >
                {device.warehouse?.warehouseName || 'Unknown Warehouse'}
              </div>
              <div
                className={`text-sm font-medium mb-6 ${warehouseImage ? 'text-white/60' : 'text-[var(--color-app-text-muted)]'}`}
              >
                ID: <span className="font-mono">{device.warehouseId}</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div
                  className={`rounded-xl p-3 border backdrop-blur-sm ${warehouseImage ? 'bg-white/10 border-white/10' : 'bg-white border-app-default shadow-sm'}`}
                >
                  <div
                    className={`text-[10px] uppercase mb-1 font-bold ${warehouseImage ? 'text-white/50' : 'text-[var(--color-app-text-subtle)]'}`}
                  >
                    Floor
                  </div>
                  <div
                    className={`text-lg font-bold ${warehouseImage ? 'text-white' : 'text-[var(--color-app-text-primary)]'}`}
                  >
                    {mapping.floorNumber || 'G'}
                  </div>
                </div>
                <div
                  className={`rounded-xl p-3 border backdrop-blur-sm ${warehouseImage ? 'bg-white/10 border-white/10' : 'bg-white border-app-default shadow-sm'}`}
                >
                  <div
                    className={`text-[10px] uppercase mb-1 font-bold ${warehouseImage ? 'text-white/50' : 'text-[var(--color-app-text-subtle)]'}`}
                  >
                    Section
                  </div>
                  <div
                    className={`text-lg font-bold ${warehouseImage ? 'text-white' : 'text-[var(--color-app-text-primary)]'}`}
                  >
                    {mapping.section || '-'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* INSTALLATION DETAILS */}
          <div className="rounded-2xl border border-app-default bg-white p-6 shadow-theme-xs">
            <h3 className="mb-4 text-sm font-bold uppercase text-[var(--color-theme-purple-500)] tracking-wider">
              Installation
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-app-default">
                <span className="text-sm text-[var(--color-app-text-muted)]">Mounting Type</span>
                <span className="text-sm font-medium text-[var(--color-app-text-primary)]">
                  {mapping.mountingType || 'Wall Mount'}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-app-default">
                <span className="text-sm text-[var(--color-app-text-muted)]">View Direction</span>
                <span className="text-sm font-medium text-[var(--color-app-text-primary)]">
                  {mapping.viewDirection || 'North'}
                </span>
              </div>
            </div>
          </div>

          {/* NETWORK HEALTH */}
          <div className="rounded-2xl border border-app-default bg-white p-6 shadow-theme-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase text-emerald-600 tracking-wider">
                Network
              </h3>
              <WifiOutlined className="text-emerald-500" />
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-[var(--color-app-text-muted)]">Signal Quality</span>
                  <span className="text-emerald-600 font-bold">98%</span>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[98%] rounded-full"></div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <div className="text-[10px] uppercase text-[var(--color-app-text-subtle)] mb-1">
                    Bandwidth
                  </div>
                  <div className="text-[var(--color-app-text-primary)] font-mono text-sm">
                    4.2 Mbps
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase text-[var(--color-app-text-subtle)] mb-1">
                    Latency
                  </div>
                  <div className="text-[var(--color-app-text-primary)] font-mono text-sm">24ms</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <NvrConnectModal
        open={isNvrModalOpen}
        onClose={() => setIsNvrModalOpen(false)}
        warehouseId={device.warehouseId!}
        existingCameraCount={0}
      />
    </div>
  );
};

export default CameraDetailsPage;
