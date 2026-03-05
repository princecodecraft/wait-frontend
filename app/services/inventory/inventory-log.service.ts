import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse } from '@/types/common.types';

export interface VehicleEntryPayload {
  warehouseId: number;
  VisitId?: string | null;
  gateId?: number;
  challanNo?: string;
  vehicle?: string; // Optinal: used for display or legacy
  vehicleId: number;
  driverName?: string;
  transporterName?: string;
  driverMobile?: string;
  visitType?: string;
  commodity?: string;
  bagWeightKg?: number | null;
  expectedQuantity: number;
  expectedBags?: string | number | null; // Optional: legacy
  entryTime?: string;
  operatorId?: string;
  mode?: string | null;
  status?: string | null;
}

export interface WeightVerificationPayload {
  vehicleEntryId: number;
  operationType: string;
  loadedWeight: number;
  emptyVehicleWeight: number;
  netWeight: number;
  wbStation: string;
  slipNumber?: string;
  slipImageUrl?: string;
}

export class InventoryLogService {
  static async fetchVehicleEntries(query: any): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
      API_ENDPOINTS.VEHICLE_ENTRIES,
      { params: query },
    );
    const payload = response.data?.data;
    const listData = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.data)
        ? payload.data
        : [];
    return {
      data: listData,
      total: payload?.total || listData.length,
      page: payload?.page || query.page || 1,
      limit: payload?.limit || query.limit || 10,
      totalPages: payload?.totalPages || 1,
    };
  }

  static async createVehicleEntry(data: VehicleEntryPayload): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.post(
      API_ENDPOINTS.VEHICLE_ENTRIES,
      data,
    );
    return response.data?.data;
  }

  static async createWeightVerification(data: WeightVerificationPayload | FormData): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.post(
      API_ENDPOINTS.WEIGHT_VERIFICATIONS,
      data,
      {
        headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
      },
    );
    return response.data?.data;
  }

  static async finalizeVehicleExit(data: any): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.post(
      API_ENDPOINTS.VEHICLE_GATE_EXIT,
      data,
    );
    return response.data?.data;
  }

  static async getVehicleEntryById(id: string | number): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
      `${API_ENDPOINTS.VEHICLE_ENTRIES}/${id}`,
    );
    return response.data?.data;
  }

  static async updateVehicleEntry(
    id: string | number,
    data: Partial<VehicleEntryPayload>,
  ): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.patch(
      `${API_ENDPOINTS.VEHICLE_ENTRIES}/${id}`,
      data,
    );
    return response.data?.data;
  }

  static async deleteVehicleEntry(id: string | number): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.delete(
      `${API_ENDPOINTS.VEHICLE_ENTRIES}/${id}`,
    );
    return response.data?.data;
  }
}
