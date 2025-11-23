export enum VehicleUpdateType {
  CRM = 'CRM',
  MANUAL = 'MANUAL',
  AI = 'AI',
}

export interface Vehicle {
  id: number;
  truckNumber: string;
  numberPlateImage?: string | null;
  tareWeight?: number | null;
  model?: string | null;
  updateType?: VehicleUpdateType;
  lastUpdatedOn?: string | null;
  isActive?: boolean;
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface VehicleQuery {
  page?: number;
  limit?: number;
  search?: string;
  model?: string;
  updateType?: VehicleUpdateType | '' | null | undefined;
  sortBy?: 'createdAt' | 'truckNumber' | 'model' | 'tareWeight';
  sortOrder?: 'ASC' | 'DESC';
}
