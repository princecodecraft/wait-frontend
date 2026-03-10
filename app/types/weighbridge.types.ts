import { VehicleEntry } from './vehicle-entry.types';

export interface WeightVerification {
  id: number;
  vehicleEntryId: number;
  vehicleEntry?: VehicleEntry;
  wbStation: string;
  loadedWeight: number;
  emptyVehicleWeight: number;
  netWeight: number;
  createdAt: string;
}

export interface CreateWeightVerificationPayload {
  vehicleEntryId: number;
  wbStation: string;
  loadedWeight: number;
  emptyVehicleWeight: number;
}

export interface WeighbridgeQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  order?: 'ASC' | 'DESC';
}
