import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse } from '@/types/common.types';
import {
  WeightVerification,
  WeighbridgeQuery,
  CreateWeightVerificationPayload,
} from '@/types/weighbridge.types';

export class WeighbridgeService {
  private static readonly ENDPOINT = '/weight-verifications';

  static async fetchList(query: WeighbridgeQuery): Promise<{
    data: WeightVerification[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response: AxiosResponse<any> = await axiosClient.get(this.ENDPOINT, {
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

  static async fetchById(id: number | string): Promise<WeightVerification> {
    const response: AxiosResponse<ApiResponse<WeightVerification>> = await axiosClient.get(
      `${this.ENDPOINT}/${id}`,
    );
    return response.data?.data as WeightVerification;
  }

  static async create(payload: CreateWeightVerificationPayload): Promise<WeightVerification> {
    const response: AxiosResponse<ApiResponse<WeightVerification>> = await axiosClient.post(
      this.ENDPOINT,
      payload,
    );
    return response.data?.data as WeightVerification;
  }

  static async update(
    id: number | string,
    payload: Partial<CreateWeightVerificationPayload>,
  ): Promise<WeightVerification> {
    // Note: If update needs multipart, we use FormData. For now assuming JSON
    const response: AxiosResponse<ApiResponse<WeightVerification>> = await axiosClient.patch(
      `${this.ENDPOINT}/${id}`,
      payload,
    );
    return response.data?.data as WeightVerification;
  }

  static async delete(id: number | string): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${this.ENDPOINT}/${id}`,
    );
    return !!response.data?.success;
  }
}
