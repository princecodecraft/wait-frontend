import { Warehouse } from '@/services/warehouse/warehouse.service';

export interface CameraDevice {
  id: number;
  deviceName: string;
  deviceCode: string;
  deviceType: string | { value: string; [key: string]: any };
  deviceSubType?: string | { value: string; [key: string]: any } | null;
  stateId?: number | null;
  districtId?: number | null;
  warehouseId?: number | null;
  warehouse?: Warehouse | null;
  shedId?: number | null;
  chamberId?: number | null;
  sectionId?: number | null;
  gateId?: number | null;
  location?: string | null;
  deviceTypeId?: number | null;
  deviceSubTypeId?: number | null;
  cameraMappingId?: number | null;
  cameraMapping?: {
    id: number;
    location?: string;
    section?: string;
    [key: string]: any;
  } | null;
  isActive: boolean;
  firmwareVersion?: string | null;
  ipAddress?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  channel?: string | null;
  token?: string | null;
  rtspUrl?: string | null;
  description?: string | null;
  status?: string | null; // reserved for runtime/heartbeat display
  lastHeartbeat?: string | null; // reserved if later implemented
  createdAt?: string;
  updatedAt?: string;
  deletedAt?: string | null;
  config?: { [key: string]: any };
  configStreaming?: { [key: string]: any } | null;
}
export interface CameraDeviceQuery {
  page?: number;
  limit?: number;
  search?: string;
  deviceType?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  warehouseId?: number;
  shedId?: number;
  chamberId?: number;
  sectionId?: number;
  gateId?: number;
}

export const DEVICE_SORT_FIELDS = [
  'createdAt',
  'deviceName',
  'deviceCode',
  'deviceType',
  'firmwareVersion',
  'ipAddress',
];
export const DEVICE_TYPES: { label: string; value: string }[] = [
  { label: 'Camera', value: 'camera' },
  { label: 'Sensor', value: 'sensor' },
  { label: 'Gateway', value: 'gateway' },
  { label: 'Controller', value: 'controller' },
  { label: 'Actuator', value: 'actuator' },
  { label: 'Other', value: 'other' },
];
export const DEVICE_SUB_TYPES: Record<string, { label: string; value: string }[]> = {
  camera: [
    { label: 'IP Camera', value: 'ip_camera' },
    { label: 'PTZ Camera', value: 'ptz_camera' },
    { label: 'Dome Camera', value: 'dome_camera' },
    { label: 'Bullet Camera', value: 'bullet_camera' },
  ],
  sensor: [
    { label: 'Temperature Sensor', value: 'temperature' },
    { label: 'Humidity Sensor', value: 'humidity' },
  ],
  gateway: [
    { label: 'MQTT Gateway', value: 'mqtt' },
    { label: 'HTTP Gateway', value: 'http' },
  ],
  controller: [],
  actuator: [],
  other: [],
};

export const DEVICE_TYPE_CONFIG_FIELDS = {
  camera: [
    { key: 'ipAddress', label: 'IP Address', type: 'text', required: true },
    { key: 'rtspUrl', label: 'RTSP URL', type: 'text', required: true, placeholder: 'rtsp://...' },
  ],
  sensor: [
    { key: 'mqttTopic', label: 'MQTT Topic', type: 'text', required: true },
    { key: 'samplingInterval', label: 'Sampling Interval (ms)', type: 'number', required: true },
  ],
  gateway: [
    { key: 'port', label: 'Port', type: 'number', required: true, min: 1, max: 65535 },
    {
      key: 'protocol',
      label: 'Protocol',
      type: 'select',
      options: [
        { label: 'MQTT', value: 'mqtt' },
        { label: 'HTTP', value: 'http' },
        { label: 'CoAP', value: 'coap' },
      ],
    },
  ],
  controller: [{ key: 'maxOutputs', label: 'Max Outputs', type: 'number', required: true }],
  actuator: [{ key: 'controlPin', label: 'Control Pin', type: 'text', required: true }],
  other: [],
} as const;
