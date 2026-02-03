import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';

export interface WarehouseConfig {
  id: number;
  warehouseId: number;
  warehouseName?: string; // Optional if joined
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUsername: string;
  dbPassword?: string; // Usually not sent back fully, or masked
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateWarehouseConfigPayload {
  warehouseId: number;
  dbHost: string;
  dbPort: number;
  dbName: string;
  dbUsername: string;
  dbPassword?: string;
}

export interface UpdateWarehouseConfigPayload extends Partial<CreateWarehouseConfigPayload> { }

export interface WarehouseConfigQuery {
  page?: number;
  limit?: number;
  search?: string;
  warehouseId?: number;
}

export class WarehouseConfigService {
  static async create(data: CreateWarehouseConfigPayload): Promise<WarehouseConfig> {
    const response: AxiosResponse<ApiResponse<WarehouseConfig>> = await axiosClient.post(
      API_ENDPOINTS.WAREHOUSE_CONFIG,
      data,
    );
    return response.data?.data as WarehouseConfig;
  }

  static async update(
    id: number | string,
    data: UpdateWarehouseConfigPayload,
  ): Promise<WarehouseConfig> {
    const response: AxiosResponse<ApiResponse<WarehouseConfig>> = await axiosClient.patch(
      `${API_ENDPOINTS.WAREHOUSE_CONFIG}/${id}`,
      data,
    );
    return response.data?.data as WarehouseConfig;
  }

  static async fetchById(id: number | string): Promise<WarehouseConfig> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
      `${API_ENDPOINTS.WAREHOUSE_CONFIG}/${id}`,
    );
    return response.data?.data as WarehouseConfig; // Adjust if nested data.data
  }

  static async fetchList(query: WarehouseConfigQuery): Promise<any> {
    const response: AxiosResponse<ApiResponse<PaginatedData<WarehouseConfig>>> =
      await axiosClient.get(API_ENDPOINTS.WAREHOUSE_CONFIG, { params: query });
    const payload = response.data?.data;

    // Normalization: If payload is an array, wrap it. If it's a paginated object, use it.
    if (Array.isArray(payload)) {
      return {
        data: payload,
        total: payload.length,
        page: query.page || 1,
        limit: query.limit || 10,
        totalPages: 1,
      };
    }

    return (
      payload || {
        data: [],
        total: 0,
        page: query.page || 1,
        limit: query.limit || 10,
        totalPages: 0,
      }
    );
  }

  static async delete(id: number | string): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${API_ENDPOINTS.WAREHOUSE_CONFIG}/${id}`,
    );
    return !!response.data?.success;
  }
}
