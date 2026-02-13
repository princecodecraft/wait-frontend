'use client';
import { Checkbox, Tag } from 'antd';
import { Cctv, Info, Cpu } from 'lucide-react';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { NvrCamera } from '@/services/nvr/nvr.service';
import { DeviceLocation } from '@/services/deviceLocation/deviceLocation.service';
import { useFormikContext } from 'formik';

interface Props {
  camera: NvrCamera;
  selected: boolean;
  onSelect: (checked: boolean) => void;
  locations: DeviceLocation[];
  disabled?: boolean;
}

export default function NvrCameraCard({ camera, selected, onSelect, locations, disabled }: Props) {
  const { setFieldValue } = useFormikContext<any>();
  return (
    <div
      className={`relative overflow-hidden rounded-xl border transition-all duration-200
        ${
          selected
            ? 'border-app-primary bg-app-primary/5 shadow-theme-sm'
            : 'border-app-default bg-app-surface hover:border-app-primary/40'
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      onClick={() => !disabled && onSelect(!selected)}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg transition-colors
              ${selected ? 'bg-app-primary text-white' : 'bg-app-elevated text-app-muted'}
            `}
          >
            <Cctv size={24} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-sm text-[var(--color-app-text-primary)] truncate">
                {camera.camera_name}
              </span>
              <Checkbox
                checked={selected}
                onChange={e => onSelect(e.target.checked)}
                disabled={disabled}
                onClick={e => e.stopPropagation()}
              />
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              <Tag className="rounded border-none bg-app-elevated text-app-muted px-2 py-0 text-[10px] font-bold uppercase m-0">
                CH {camera.channel}
              </Tag>
              <Tag className="rounded border-app-default bg-app-surface text-app-muted px-2 py-0 text-[10px] font-medium m-0">
                {camera.manufacturer}
              </Tag>
            </div>

            <div className="mt-2 flex items-center gap-2 text-[10px] text-app-subtle font-medium uppercase tracking-wider">
              <Cpu size={12} />
              <span className="truncate">{camera.model || 'Unknown Model'}</span>
            </div>
          </div>
        </div>

        {selected && (
          <div
            className="mt-4 pt-4 border-t border-app-default space-y-4 animate-in fade-in duration-200"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <Info size={14} className="text-app-primary" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-app-primary">
                Configuration
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <SelectInput
                name={`meta.${camera.token}.cameraMappingId`}
                label="Installation Location"
                required
                placeholder="Select location"
                options={locations.map(loc => ({
                  label: loc.location,
                  value: loc.id,
                }))}
                onChange={value => {
                  setFieldValue(`meta.${camera.token}.cameraMappingId`, value);
                  const selectedLoc = locations.find(l => l.id === value);
                  setFieldValue(`meta.${camera.token}.location`, selectedLoc?.location || null);
                }}
              />

              <TextInput
                name={`meta.${camera.token}.description`}
                label="Device Purpose"
                required
                placeholder="e.g. Entrance monitoring"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
