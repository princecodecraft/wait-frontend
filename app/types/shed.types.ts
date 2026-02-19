import { Section } from './section.types';

export interface Shed {
    id: number;
    shedName: string;
    shedCode?: string;
    warehouseId: number;
    warehouse?: {
        id: number;
        warehouseName: string;
    };
    shedType?: string;
    length?: number;
    width?: number;
    height?: number; // in meters
    totalCapacity?: number; // Tons / Units
    floorType?: string;
    ventilationAvailable: boolean;
    fireSafetyAvailable: boolean;
    status?: string;
    remarks?: string;
    createdAt: string;
    updatedAt: string;
    sections?: Section[];
}

export interface CreateShedPayload {
    shedName: string;
    shedCode?: string;
    warehouseId: number;
    shedType?: string;
    length?: number;
    width?: number;
    height?: number;
    totalCapacity?: number;
    floorType?: string;
    ventilationAvailable: boolean;
    fireSafetyAvailable: boolean;
    status?: string;
    remarks?: string;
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

export const FLOOR_TYPES = [
    { label: 'Concrete', value: 'Concrete' },
    { label: 'Epoxy', value: 'Epoxy' },
    { label: 'Tiles', value: 'Tiles' },
];

export const SHED_STATUSES = [
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Under Maintenance', value: 'UNDER_MAINTENANCE' },
    { label: 'Closed', value: 'CLOSED' },
];
