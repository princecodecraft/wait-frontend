import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';

export interface DeviceLocation {
  id: number;
  warehouse_id?: number | null;
  warehouseId?: number | null;
  location: string;
  floorNumber: number | null;
  section: string;
  mountingType: string;
  viewDirection: string;
  warehouse?: {
    id: number;
    warehouseName: string;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateDeviceLocationPayload {
  warehouse_id: number;
  location: string;
  floorNumber: number;
  section: string;
  mountingType: string;
  viewDirection: string;
}

export interface DeviceLocationQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouse_id?: number;
}

export class DeviceLocationService {
  static async create(data: CreateDeviceLocationPayload): Promise<DeviceLocation> {
    const response: AxiosResponse<ApiResponse<DeviceLocation>> = await axiosClient.post(
      API_ENDPOINTS.DEVICE_LOCATIONS,
      data,
    );
    return response.data?.data as DeviceLocation;
  }

  static async update(
    id: number | string,
    data: Partial<CreateDeviceLocationPayload>,
  ): Promise<DeviceLocation> {
    const response: AxiosResponse<ApiResponse<DeviceLocation>> = await axiosClient.patch(
      `${API_ENDPOINTS.DEVICE_LOCATIONS}/${id}`,
      data,
    );
    return response.data?.data as DeviceLocation;
  }

  static async fetchById(id: number | string): Promise<DeviceLocation> {
    const response: AxiosResponse<ApiResponse<DeviceLocation>> = await axiosClient.get(
      `${API_ENDPOINTS.DEVICE_LOCATIONS}/${id}`,
    );
    return response.data?.data as DeviceLocation;
  }

  static async fetchList(query: DeviceLocationQuery): Promise<PaginatedData<DeviceLocation>> {
    const response: AxiosResponse<ApiResponse<PaginatedData<DeviceLocation>>> =
      await axiosClient.get(API_ENDPOINTS.DEVICE_LOCATIONS, { params: query });

    // Handle case where API might return array directly or inside data
    const payload = response.data?.data;

    // If payload is array (mock/simple API) vs Paginated struct
    if (Array.isArray(payload)) {
      return {
        data: payload,
        total: payload.length,
        page: query.page || 1,
        limit: query.limit || 10,
        totalPages: Math.ceil(payload.length / (query.limit || 10)),
      };
    }

    return payload as PaginatedData<DeviceLocation>;
  }

  static async delete(id: number | string): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${API_ENDPOINTS.DEVICE_LOCATIONS}/${id}`,
    );
    return !!response.data?.success;
  }

  static async fetchByWarehouseId(warehouseId: number): Promise<DeviceLocation[]> {
    const response: AxiosResponse<ApiResponse<{ data: DeviceLocation[] }>> = await axiosClient.get(
      `${API_ENDPOINTS.DEVICE_LOCATIONS}/warehouse/${warehouseId}`,
    );

    // Based on user provided JSON, the inner data might be in data.data
    const payload = response.data?.data as any;
    return Array.isArray(payload?.data) ? payload.data : [];
  }
}
