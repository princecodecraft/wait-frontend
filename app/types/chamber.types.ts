export interface Chamber {
    id: number;
    chamberName: string;
    chamberCode?: string;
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
    storageCapacity?: number | null;
    maxNoOfBags?: number | null;
    currentWeight?: number | null;
    currentNoOfBags?: number | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateChamberPayload {
    chamberName: string;
    chamberCode?: string;
    warehouseId: number;
    shedId: number;
    storageCapacity?: number | null;
    maxNoOfBags?: number | null;
    currentWeight?: number | null;
    currentNoOfBags?: number | null;
}

export interface UpdateChamberPayload extends Partial<CreateChamberPayload> { }

export interface ChamberQuery {
    page?: number;
    limit?: number;
    search?: string;
    warehouseId?: number;
    shedId?: number;
}
