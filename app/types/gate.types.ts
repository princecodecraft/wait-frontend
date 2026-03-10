export interface Gate {
  id: number;
  gateName: string;
  gateCode: string;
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
  chamberId: number;
  chamber?: {
    id: number;
    chamberName: string;
  };
  sectionId: number;
  section?: {
    id: number;
    sectionName: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGatePayload {
  gateName: string;
  gateCode: string;
  warehouseId: number;
  shedId: number;
  chamberId: number;
  sectionId: number;
}

export interface UpdateGatePayload extends Partial<CreateGatePayload> { }

export interface GateQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
  shedId?: number;
  chamberId?: number;
  sectionId?: number;
}
