export interface Gate {
  id: number;
  gateName: string;
  warehouseId: number;
  warehouse?: {
    id: number;
    warehouseName: string;
  };
  Warehouse?: {
    id: number;
    warehouseName: string;
  };
  shedId: number;
  shed?: {
    id: number;
    shedName: string;
  };
  Shed?: {
    id: number;
    shedName: string;
  };
  chamberId: number;
  chamber?: {
    id: number;
    chamberName: string;
  };
  Chamber?: {
    id: number;
    chamberName: string;
  };
  createdAt: string;
  updatedAt: string;
  sections?: any[];
}

export interface CreateGatePayload {
  gateName: string;
  warehouseId: number;
  shedId: number;
  chamberId: number;
}

export interface UpdateGatePayload extends Partial<CreateGatePayload> { }

export interface GateQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
  shedId?: number;
  chamberId?: number;
}
