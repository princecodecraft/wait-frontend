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
      className={`border rounded-xl bg-white p-4 transition-all
        ${selected ? 'border-blue-500 shadow-md' : 'border-gray-200 hover:shadow-sm'}
      `}
    >
      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex gap-3">
          <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
            <VideoCameraOutlined className="text-xl text-blue-600" />
          </div>

          <div>
            <div className="font-semibold text-gray-800">{camera.camera_name}</div>

            <div className="text-xs text-gray-500 mt-1">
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

// 'use client';

// import { Checkbox } from 'antd';
// import HlsPlayer from '@/components/admin/camera/HlsPlayer';
// import TextInput from '@/components/common/form/TextInput';
// import { NvrCamera } from '@/services/nvr/nvr.service';

// interface Props {
//   camera: NvrCamera;
//   selected: boolean;
//   onSelect: (checked: boolean) => void;
//   disabled?: boolean;
//   streamUrl: string;
//   previewActive: boolean;
// }

// export default function NvrCameraCard({
//   camera,
//   selected,
//   onSelect,
//   disabled,
//   streamUrl,
//   previewActive,
// }: Props) {
//   return (
//     <div className="border rounded-lg bg-white shadow-sm p-4 block md:flex gap-4">
//       {/* PREVIEW */}
//       <div className="w-[360px] h-[200px] bg-black rounded-md overflow-hidden">
//         {previewActive && <HlsPlayer src={streamUrl} />}
//       </div>

//       {/* DETAILS */}
//       <div className="flex-1 space-y-2">
//         <div className="flex justify-between">
//           <div>
//             <div className="font-semibold">{camera.camera_name}</div>
//             <div className="text-xs text-gray-500">
//               Channel {camera.channel} · {camera.manufacturer}
//             </div>
//           </div>

//           <Checkbox
//             checked={selected}
//             onChange={e => onSelect(e.target.checked)}
//             disabled={disabled}
//           />
//         </div>

//         {selected && (
//           <div className="grid grid-cols-1 gap-3 pt-2">
//             <TextInput
//               name={`meta.${camera.token}.location`}
//               label="Location"
//               required
//               transform={v =>
//                 v
//                   .toUpperCase()
//                   .replace(/\s+/g, '_')
//                   .replace(/[^A-Z0-9_]/g, '')
//               }
//               pattern="^[A-Z0-9_]*$"
//             />
//             <TextInput name={`meta.${camera.token}.description`} label="Description" required />
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
