export interface Section {
  id: number;
  sectionName: string;
  sectionCode?: string;
  warehouseId: number;
  warehouse?: {
    id: number;
    warehouseName: string;
  };
  shedId: number;
  shed?: {
    id: number;
    shedName: string;
  };
  chamberId?: number;
  chamber?: {
    id: number;
    chamberName: string;
  };
  gateId?: number;
  gate?: {
    id: number;
    gateName: string;
  };
  sectionType?: string;
  maxWeight?: number | null;
  maxNoOfBags?: number | null;
  currentWeight?: number | null;
  currentNoOfBags?: number | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSectionPayload {
  sectionName: string;
  sectionCode?: string;
  warehouseId: number;
  shedId: number;
  chamberId?: number;
  gateId?: number;
  sectionType?: string;
  maxWeight?: number | null;
  maxNoOfBags?: number | null;
  currentWeight?: number | null;
  currentNoOfBags?: number | null;
}

export interface UpdateSectionPayload extends Partial<CreateSectionPayload> { }

export interface SectionQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
  shedId?: number;
  chamberId?: number;
  gateId?: number;
  sectionType?: string;
}

export const SECTION_TYPES = [
  { label: 'Receiving', value: 'Receiving' },
  { label: 'Storage', value: 'Storage' },
  { label: 'Cold', value: 'Cold' },
  { label: 'Dispatch', value: 'Dispatch' },
  { label: 'Hazardous', value: 'Hazardous' },
  { label: 'Thermal', value: 'Thermal' },
];

export const SECTION_STATUSES = [
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];
