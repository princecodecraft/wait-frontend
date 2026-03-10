import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse } from '@/types/common.types';
import {
  VehicleEntry,
  VehicleEntryQuery,
  CreateVehicleEntryPayload,
} from '@/types/vehicle-entry.types';

export class VehicleEntryService {
  static async fetchList(query: VehicleEntryQuery): Promise<{
    data: VehicleEntry[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response: AxiosResponse<any> = await axiosClient.get(API_ENDPOINTS.VEHICLE_ENTRIES, {
      params: query,
    });
    const payload = response.data?.data;
    return {
      data: payload?.data || [],
      total: Number(payload?.total) || 0,
      page: Number(payload?.page) || query.page || 1,
      limit: Number(payload?.limit) || query.limit || 10,
      totalPages: Number(payload?.totalPages) || 0,
    };
  }

  static async fetchById(id: number | string): Promise<VehicleEntry> {
    const response: AxiosResponse<ApiResponse<VehicleEntry>> = await axiosClient.get(
      `${API_ENDPOINTS.VEHICLE_ENTRIES}/${id}`,
    );
    return response.data?.data as VehicleEntry;
  }

  static async create(payload: CreateVehicleEntryPayload): Promise<VehicleEntry> {
    const response: AxiosResponse<ApiResponse<VehicleEntry>> = await axiosClient.post(
      API_ENDPOINTS.VEHICLE_ENTRIES,
      payload,
    );
    return response.data?.data as VehicleEntry;
  }

  static async update(
    id: number | string,
    payload: Partial<CreateVehicleEntryPayload>,
  ): Promise<VehicleEntry> {
    const response: AxiosResponse<ApiResponse<VehicleEntry>> = await axiosClient.patch(
      `${API_ENDPOINTS.VEHICLE_ENTRIES}/${id}`,
      payload,
    );
    return response.data?.data as VehicleEntry;
  }

  static async delete(id: number | string): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${API_ENDPOINTS.VEHICLE_ENTRIES}/${id}`,
    );
    return !!response.data?.success;
  }
}
