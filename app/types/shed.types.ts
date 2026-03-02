import { Section } from './section.types';

export interface Shed {
  id: number;
  shedName: string;
  shedCode?: string;
  warehouseId: number;
  warehouse?: {
    id: number;
    warehouseName: string;
    isMultiShed: boolean;
    isDividedInSections: boolean;
  };
  shedType?: string;
  length?: number;
  width?: number;
  height?: number; // in meters
  floorArea?: number;
  grossStorageVolume?: number;
  storageCapacity?: number | null;
  maxNoOfBags?: number | null;
  currentWeight?: number | null;
  currentNoOfBags?: number | null;
  status?: string;
  createdAt: string;
  updatedAt: string;
  sections?: Section[];
  chambers?: any[];
}

export interface CreateShedPayload {
  shedName: string;
  shedCode?: string;
  warehouseId: number;
  shedType?: string;
  length?: number;
  width?: number;
  height?: number;
  floorArea?: number;
  grossStorageVolume?: number;
  storageCapacity?: number | null;
  maxNoOfBags?: number | null;
  currentWeight?: number | null;
  currentNoOfBags?: number | null;
}

export interface UpdateShedPayload extends Partial<CreateShedPayload> { }

export interface ShedQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
  status?: string;
  shedType?: string;
}

export const SHED_TYPES = [
  { label: 'PEB', value: 'PEB' },
  { label: 'RCC', value: 'RCC' },
  { label: 'Steel', value: 'Steel' },
  { label: 'Open', value: 'Open' },
  { label: 'Cold', value: 'Cold' },
];

export const SHED_STATUSES = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Under Maintenance', value: 'UNDER_MAINTENANCE' },
  { label: 'Closed', value: 'CLOSED' },
];
