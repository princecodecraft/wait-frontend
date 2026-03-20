import { VehicleEntry } from './vehicle-entry.types';
import { Warehouse } from '@/services/warehouse/warehouse.service';
import { Shed } from './shed.types';
import { Section } from './section.types';

export interface LoadingUnloading {
  id: number;
  visitId: string;
  operationType: string;
  vehicleEntryId?: number;
  vehicleEntry?: VehicleEntry;
  warehouseId?: number;
  warehouse?: Warehouse;
  shedId?: number;
  shed?: Shed;
  sectionId?: number;
  section?: Section;
  material?: string;
  boraCount: number;
  weightPerBora: number;
  totalWeight: number;
  operatorName?: string;
  operationTime?: string;
  commodity?: string;
  bagsMoved?: number;
  workerName?: string;
  supervisorName?: string;
  remarks?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLoadingUnloadingPayload {
  visitId: string;
  operationType: string;
  vehicleEntryId?: number;
  warehouseId?: number;
  shedId?: number;
  sectionId?: number;
  material?: string;
  boraCount?: number;
  weightPerBora?: number;
  totalWeight?: number;
  operatorName?: string;
  operationTime?: string;
  commodity?: string;
  bagsMoved?: number;
  workerName?: string;
  supervisorName?: string;
  remarks?: string;
}

export interface UnloadingQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  operationType?: string;
  warehouseId?: number | null;
  shedId?: number | null;
  sectionId?: number | null;
}
