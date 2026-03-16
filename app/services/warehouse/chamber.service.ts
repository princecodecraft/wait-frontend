import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import {
  Chamber,
  CreateChamberPayload,
  UpdateChamberPayload,
  ChamberQuery,
} from '@/types/chamber.types';

export class ChamberService {
  static async create(data: CreateChamberPayload): Promise<Chamber> {
    const response: AxiosResponse<ApiResponse<Chamber>> = await axiosClient.post(
      API_ENDPOINTS.CHAMBERS,
      data,
    );
    return response.data?.data as Chamber;
  }

  static async update(id: number | string, data: UpdateChamberPayload): Promise<Chamber> {
    const response: AxiosResponse<ApiResponse<Chamber>> = await axiosClient.patch(
      `${API_ENDPOINTS.CHAMBERS}/${id}`,
      data,
    );
    return response.data?.data as Chamber;
  }

  static async fetchById(id: number | string): Promise<Chamber> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
      `${API_ENDPOINTS.CHAMBERS}/${id}`,
    );
    return response.data?.data as Chamber;
  }

  static async fetchList(query: ChamberQuery): Promise<PaginatedData<Chamber>> {
    const response: AxiosResponse<ApiResponse<PaginatedData<Chamber> | Chamber | Chamber[]>> =
      await axiosClient.get(API_ENDPOINTS.CHAMBERS, {
        params: { ...query, sortBy: 'id', order: 'DESC' },
      });

    const payload = response.data?.data;

    if (Array.isArray(payload)) {
      return {
        data: payload,
        total: payload.length,
        page: query.page || 1,
        limit: query.limit || 10,
        totalPages: Math.ceil(payload.length / (query.limit || 10)),
      };
    } else if (payload && typeof payload === 'object') {
      const paginatedData = payload as any;
      const listData = Array.isArray(paginatedData.mappedData)
        ? paginatedData.mappedData
        : Array.isArray(paginatedData.data)
          ? paginatedData.data
          : [];

      return {
        data: listData,
        total: paginatedData.total ?? listData.length,
        page: paginatedData.page ?? query.page ?? 1,
        limit: paginatedData.limit ?? query.limit ?? 10,
        totalPages: paginatedData.totalPages ?? 1,
      };
    }

    return {
      data: [],
      total: 0,
      page: query.page || 1,
      limit: query.limit || 10,
      totalPages: 0,
    };
  }

  static async delete(id: number | string): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${API_ENDPOINTS.CHAMBERS}/${id}`,
    );
    return !!response.data?.success;
  }
}
