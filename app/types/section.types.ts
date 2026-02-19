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
    sectionType?: string;
    capacity?: number;
    rackCount?: number;
    temperatureControlled: boolean;
    minTemperature?: number;
    maxTemperature?: number;
    supervisorName?: string;
    status?: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
}

export interface CreateSectionPayload {
    sectionName: string;
    sectionCode?: string;
    warehouseId: number;
    shedId: number;
    sectionType?: string;
    capacity?: number;
    rackCount?: number;
    temperatureControlled: boolean;
    minTemperature?: number | null;
    maxTemperature?: number | null;
    supervisorName?: string;
    status?: string;
    description?: string;
}

export interface UpdateSectionPayload extends Partial<CreateSectionPayload> { }

export interface SectionQuery {
    page?: number;
    limit?: number;
    search?: string;
    warehouseId?: number;
    shedId?: number;
    status?: string;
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
