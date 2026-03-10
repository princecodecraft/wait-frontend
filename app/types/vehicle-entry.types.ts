import { Warehouse } from '@/services/warehouse/warehouse.service';
import { Shed } from './shed.types';
import { Chamber } from './chamber.types';
import { Gate } from './gate.types';
import { Vehicle } from './vehicle.types';

export interface VehicleEntry {
  id: number;
  visitId?: string;
  challanNo: string;
  vehicleId: number;
  vehicle?: Vehicle;
  driverName: string;
  driverMobile: string;
  transporterName: string;
  materialName: string;
  warehouseId: number;
  warehouse?: Warehouse;
  shedId: number;
  shed?: Shed;
  chamberId?: number | null;
  chamber?: Chamber;
  sectionId?: number | null;
  entryGateId: number;
  entryGate?: Gate;
  entryTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleEntryPayload {
  challanNo: string;
  vehicleId: number;
  driverName: string;
  driverMobile: string;
  transporterName: string;
  materialName: string;
  warehouseId: number;
  shedId: number;
  chamberId?: number | null;
  sectionId?: number | null;
  entryGateId: number;
  entryTime: string;
}

export interface VehicleEntryQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
  shedId?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}
