import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import { Gate, CreateGatePayload, UpdateGatePayload, GateQuery } from '@/types/gate.types';

export class GateService {
  static async create(data: CreateGatePayload): Promise<Gate> {
    const response: AxiosResponse<ApiResponse<Gate>> = await axiosClient.post(
      API_ENDPOINTS.GATES,
      data,
    );
    return response.data?.data as Gate;
  }

  static async update(id: number | string, data: UpdateGatePayload): Promise<Gate> {
    const response: AxiosResponse<ApiResponse<Gate>> = await axiosClient.patch(
      `${API_ENDPOINTS.GATES}/${id}`,
      data,
    );
    return response.data?.data as Gate;
  }

  static async fetchById(id: number | string): Promise<Gate> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
      `${API_ENDPOINTS.GATES}/${id}`,
    );
    return response.data?.data as Gate;
  }

  static async fetchList(query: GateQuery): Promise<PaginatedData<Gate>> {
    const response: AxiosResponse<ApiResponse<PaginatedData<Gate> | Gate | Gate[]>> =
      await axiosClient.get(API_ENDPOINTS.GATES, {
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
      `${API_ENDPOINTS.GATES}/${id}`,
    );
    return !!response.data?.success;
  }
}
