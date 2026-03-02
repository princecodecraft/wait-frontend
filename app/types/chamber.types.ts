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
  gates?: any[];
}

export interface CreateChamberPayload {
  chamberName: string;
  warehouseId: number;
  shedId: number;
}

export interface UpdateChamberPayload extends Partial<CreateChamberPayload> { }

export interface ChamberQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
  shedId?: number;
}
