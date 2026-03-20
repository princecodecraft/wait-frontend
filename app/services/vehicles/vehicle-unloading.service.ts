import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { AxiosResponse } from 'axios';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import {
  LoadingUnloading,
  CreateLoadingUnloadingPayload,
  UnloadingQuery,
} from '@/types/loading-unloading.types';

export class VehicleUnloadingService {
  private static readonly ENDPOINT = API_ENDPOINTS.VEHICLE_UNLOADING;

  static async fetchList(query: UnloadingQuery = {}): Promise<PaginatedData<LoadingUnloading>> {
    const response: AxiosResponse<ApiResponse<PaginatedData<LoadingUnloading>>> =
      await axiosClient.get(this.ENDPOINT, { params: query });

    const data = response.data?.data;
    if (Array.isArray(data)) {
      return {
        data: data,
        total: data.length,
        page: 1,
        limit: data.length,
        totalPages: 1,
      };
    }
    return data as PaginatedData<LoadingUnloading>;
  }

  static async fetchById(id: number): Promise<LoadingUnloading> {
    const response: AxiosResponse<ApiResponse<LoadingUnloading>> = await axiosClient.get(
      `${this.ENDPOINT}/${id}`,
    );
    return response.data?.data as LoadingUnloading;
  }

  static async create(payload: CreateLoadingUnloadingPayload): Promise<LoadingUnloading> {
    const response: AxiosResponse<ApiResponse<LoadingUnloading>> = await axiosClient.post(
      this.ENDPOINT,
      payload,
    );
    return response.data?.data as LoadingUnloading;
  }

  static async update(
    id: number,
    payload: Partial<CreateLoadingUnloadingPayload>,
  ): Promise<LoadingUnloading> {
    const response: AxiosResponse<ApiResponse<LoadingUnloading>> = await axiosClient.patch(
      `${this.ENDPOINT}/${id}`,
      payload,
    );
    return response.data?.data as LoadingUnloading;
  }

  static async delete(id: number): Promise<void> {
    await axiosClient.delete(`${this.ENDPOINT}/${id}`);
  }
}
