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
  tareWeight?: number | null;
  maxCapacity?: number | null;
  make?: string | null;
  model?: string | null;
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
