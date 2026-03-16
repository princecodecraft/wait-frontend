export interface Chamber {
  id: number;
  chamberName: string;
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
  createdAt: string;
  updatedAt: string;
  maxWeight?: number;
  maxNoOfBags?: number;
  currentWeight?: number;
  currentNoOfBags?: number;
  gates?: any[];
}

export interface CreateChamberPayload {
  chamberName: string;
  warehouseId: number;
  shedId: number;
  maxWeight?: number | null;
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
