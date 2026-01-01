/* eslint-disable */

'use client';
import { Modal } from 'antd';
import { useEffect, useMemo, useState } from 'react';

// --- Types ---
export interface Camera {
  id: string;
  loc: string;
  status: 'Online' | 'Offline';
}

// --- Mock Data (Replace with API Service call later) ---
const MOCK_CAMERAS: Camera[] = [
  { id: 'WB-CAM-101', loc: 'Entry Gate East', status: 'Online' },
  { id: 'WB-CAM-102', loc: 'Loading Bay 04', status: 'Online' },
  { id: 'WB-CAM-103', loc: 'Main Office', status: 'Offline' },
  { id: 'WB-CAM-104', loc: 'Storage Area A', status: 'Online' },
  { id: 'WB-CAM-105', loc: 'Exit Gate West', status: 'Online' },
  { id: 'WB-CAM-106', loc: 'Perimeter Wall N', status: 'Online' },
  { id: 'WB-CAM-107', loc: 'Packing Unit 2', status: 'Online' },
  { id: 'WB-CAM-108', loc: 'Staff Canteen', status: 'Offline' },
];

interface CameraMapperProps {
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
}

export const CameraMapper = ({ value, onChange, disabled = false }: CameraMapperProps) => {
  // disable eslint
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [search, setSearch] = useState('');
  const [previewCam, setPreviewCam] = useState<Camera | null>(null);

  //   // Simulate Fetching Cameras
  useEffect(() => {
    // TODO: Replace with actual API call, e.g., await CameraService.getAll();
    setCameras(MOCK_CAMERAS);
  }, []);

  const selectedSet = useMemo(() => new Set(value), [value]);

  const filteredCameras = useMemo(() => {
    const s = search.toLowerCase();
    return cameras.filter(c => c.id.toLowerCase().includes(s) || c.loc.toLowerCase().includes(s));
  }, [cameras, search]);

  const toggleCamera = (id: string) => {
    if (disabled) return;
    const newSet = new Set(selectedSet);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    onChange(Array.from(newSet));
  };

  const handleSelectAll = () => {
    if (disabled) return;
    if (selectedSet.size === cameras.length) {
      onChange([]);
    } else {
      onChange(cameras.map(c => c.id));
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 mt-6 mb-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Map Surveillance Cameras</h3>
          <p className="text-sm text-gray-500">Select cameras to link with this warehouse</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <input
              type="text"
              placeholder="Search Camera ID..."
              disabled={disabled}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full md:w-64 pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm disabled:bg-gray-100"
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
            disabled={disabled}
            className="text-emerald-600 hover:text-emerald-700 text-sm font-semibold whitespace-nowrap disabled:text-gray-400"
          >
            {selectedSet.size === cameras.length ? 'Deselect All' : 'Select All'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
        {filteredCameras.map(cam => {
          const isSelected = selectedSet.has(cam.id);
          const isOnline = cam.status === 'Online';
          return (
            <div
              key={cam.id}
              onClick={() => toggleCamera(cam.id)}
              className={`relative p-4 rounded-xl border-2 transition-all duration-200 group ${
                disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
              } ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-gray-100 hover:border-emerald-200 bg-gray-50'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <button
                  type="button"
                  onClick={e => {
                    e.stopPropagation();
                    setPreviewCam(cam);
                  }}
                  className="p-2 bg-white rounded-lg shadow-sm text-gray-400 hover:text-emerald-600 border border-transparent hover:border-emerald-200 transition-all"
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
                  className={`w-5 h-5 rounded border flex items-center justify-center ${
                    isSelected ? 'bg-emerald-600 border-emerald-600' : 'bg-white border-gray-300'
                  }`}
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
              <h4 className="font-bold text-gray-800 text-sm">{cam.id}</h4>
              <p className="text-xs text-gray-500">{cam.loc}</p>
              <div className="mt-2 flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}
                ></span>
                <span
                  className={`text-[10px] uppercase font-bold ${
                    isOnline ? 'text-green-600' : 'text-red-400'
                  }`}
                >
                  {cam.status}
                </span>
              </div>
            </div>
          );
        })}
        {filteredCameras.length === 0 && (
          <div className="col-span-full text-center py-8 text-gray-500">No cameras found.</div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t flex justify-between items-center">
        <span className="text-sm font-medium text-emerald-700">
          {selectedSet.size} Cameras Selected
        </span>
      </div>

      {/* Preview Modal */}
      <Modal
        open={!!previewCam}
        onCancel={() => setPreviewCam(null)}
        footer={null}
        title={`Live Preview: ${previewCam?.id}`}
        width={700}
        destroyOnHidden
        centered
      >
        <div className="aspect-video bg-black rounded-lg overflow-hidden flex items-center justify-center mt-4">
          {previewCam && (
            <video className="w-full h-full object-cover" controls autoPlay muted loop>
              <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          )}
        </div>
        <p className="mt-2 text-gray-500 text-sm">Location: {previewCam?.loc}</p>
      </Modal>
    </div>
  );
};
