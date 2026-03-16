import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse } from '@/types/common.types';

export interface CapacityDetails {
  metric_tons: number;
  bags: number;
}

export interface WarehouseCapacity {
  total_warehouses: number;
  planned_capacity: CapacityDetails;
  current_status: CapacityDetails;
  state_erp: {
    planned: CapacityDetails;
    current: CapacityDetails;
  };
}

export interface IctDevice {
  device_type: string;
  total_devices: number;
  working_devices: number;
}

export interface VehicleStats {
  entry: number;
  exit: number;
}

export interface GrainStats {
  unloading: CapacityDetails;
  loading: CapacityDetails;
}

export interface OperationalEfficiency {
  average_entry_exit_hours: number;
  vehicles: {
    loading_hours: number;
    unloading_hours: number;
  };
}

export interface PeriodStats {
  vehicles: VehicleStats;
  grains: GrainStats;
  operational_efficiency: OperationalEfficiency;
}

export interface DeviceStream {
  id: number;
  deviceName: string;
  warehouseName: string;
  streamingUrl: string | null;
  configStreaming?: Record<string, any> | null;
}

export interface DashboardData {
  warehouse_capacity: WarehouseCapacity;
  ict_devices: IctDevice[];
  device_streams: DeviceStream[];
  today: PeriodStats;
  last_week: PeriodStats;
  last_month: PeriodStats;
}

export class DashboardService {
  static async fetchDashboardData(): Promise<DashboardData> {
    const response: AxiosResponse<ApiResponse<{ dashboard: DashboardData }>> =
      await axiosClient.get(API_ENDPOINTS.DASHBOARD);
    return response.data.data.dashboard;
  }
}
