'use client';

import { Checkbox, Tag } from 'antd';
import { VideoCameraOutlined } from '@ant-design/icons';
import TextInput from '@/components/common/form/TextInput';
import { NvrCamera } from '@/services/nvr/nvr.service';

interface Props {
  camera: NvrCamera;
  selected: boolean;
  onSelect: (checked: boolean) => void;
  disabled?: boolean;
}

export default function NvrCameraCard({ camera, selected, onSelect, disabled }: Props) {
  return (
    <div
      className={`rounded-xl border bg-app-surface p-4 transition-all
        ${selected ? 'border-blue-light-600 shadow-theme-sm' : 'border-app-default hover:shadow-theme-xs'}
      `}
    >
      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-light-100">
            <VideoCameraOutlined className="text-xl text-blue-light-700" />
          </div>

          <div>
            <div className="font-semibold text-[var(--color-app-text-primary)]">
              {camera.camera_name}
            </div>

            <div className="mt-1 text-xs text-app-muted">
              Channel {camera.channel} · {camera.manufacturer}
            </div>

            <div className="flex gap-2 mt-2">
              <Tag color="blue">RTSP</Tag>
              <Tag>{camera.model || 'Unknown Model'}</Tag>
            </div>
          </div>
        </div>

        <Checkbox
          checked={selected}
          onChange={e => onSelect(e.target.checked)}
          disabled={disabled}
        />
      </div>

      {/* EXTRA FIELDS (ONLY WHEN SELECTED) */}
      {selected && (
        <div className="mt-4 grid grid-cols-1 gap-3">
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
  );
}
