export enum VehicleUpdateType {
  CRM = 'CRM',
  MANUAL = 'MANUAL',
  AI = 'AI',
}

export interface Vehicle {
  id: number;
  truckNumber: string;
  vehicleImage?: string | null;
  numberPlateImage?: string | null;
  tareWeight?: number | string | null;
  maxCapacity?: number | string | null;
  make?: string | null;
  model?: { id: number; name: string; year?: number } | string | null;
  brand?: { id: number; name: string } | null;
  brandId?: number | null;
  modelId?: number | null;
  yearOfRegistration?: number | null;
  isInContract?: boolean;
  pollutionExpiryDate?: string | null;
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
