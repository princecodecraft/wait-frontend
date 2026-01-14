'use client';

import { Checkbox } from 'antd';
import HlsPlayer from '@/components/admin/camera/HlsPlayer';
import TextInput from '@/components/common/form/TextInput';
import { NvrCamera } from '@/services/nvr/nvr.service';

interface Props {
  camera: NvrCamera;
  selected: boolean;
  onSelect: (checked: boolean) => void;
  disabled?: boolean;
  streamUrl: string;
  previewActive: boolean;
}

export default function NvrCameraCard({
  camera,
  selected,
  onSelect,
  disabled,
  streamUrl,
  previewActive,
}: Props) {
  return (
    <div className="border rounded-lg bg-white shadow-sm p-4 block md:flex gap-4">
      {/* PREVIEW */}
      <div className="w-[360px] h-[200px] bg-black rounded-md overflow-hidden">
        {previewActive && <HlsPlayer src={streamUrl} />}
      </div>

      {/* DETAILS */}
      <div className="flex-1 space-y-2">
        <div className="flex justify-between">
          <div>
            <div className="font-semibold">{camera.camera_name}</div>
            <div className="text-xs text-gray-500">
              Channel {camera.channel} · {camera.manufacturer}
            </div>
          </div>

          <Checkbox
            checked={selected}
            onChange={e => onSelect(e.target.checked)}
            disabled={disabled}
          />
        </div>

        {selected && (
          <div className="grid grid-cols-1 gap-3 pt-2">
            <TextInput
              name={`meta.${camera.token}.location`}
              label="Location"
              required
              transform={v =>
                v
                  .toUpperCase()
                  .replace(/\s+/g, '_')
                  .replace(/[^A-Z0-9_]/g, '')
              }
              pattern="^[A-Z0-9_]*$"
            />
            <TextInput name={`meta.${camera.token}.description`} label="Description" required />
          </div>
        )}
      </div>
    </div>
  );
}
