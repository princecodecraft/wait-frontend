import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import { CameraDevice, CameraDeviceQuery } from '@/types/camera.types';

export interface CreateCameraDevicePayload {
  deviceName: string;
  deviceCode: string;
  deviceType: string;
  warehouseId?: number | null;
  stateId?: number | null;
  districtId?: number | null;
  location?: string | null;
  isActive?: boolean;
  status?: string | null;
  firmwareVersion?: string | null;
  ipAddress?: string | null;
  description?: string | null;
  config?: { [key: string]: any };
}

export interface UpdateCameraDevicePayload extends Partial<CreateCameraDevicePayload> {}

export class CameraDeviceService {
  static async fetchList(
    query: CameraDeviceQuery,
    signal?: AbortSignal,
  ): Promise<{
    data: CameraDevice[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response: AxiosResponse<ApiResponse<PaginatedData<CameraDevice>>> = await axiosClient.get(
      API_ENDPOINTS.CAMERAS,
      { params: query, signal },
    );
    const payload = response.data?.data;
    const list = Array.isArray(payload?.data) ? payload.data : [];
    return {
      data: list,
      total: Number(payload?.total) || 0,
      page: Number(payload?.page) || query.page || 1,
      limit: Number(payload?.limit) || query.limit || 10,
      totalPages: Number(payload?.totalPages) || 0,
    };
  }

  static async fetchById(id: number | string, signal?: AbortSignal): Promise<CameraDevice> {
    const response: AxiosResponse<ApiResponse<CameraDevice>> = await axiosClient.get(
      `${API_ENDPOINTS.CAMERAS}/${id}`,
      { signal },
    );
    return response.data?.data as CameraDevice;
  }

  static async create(
    data: CreateCameraDevicePayload,
    signal?: AbortSignal,
  ): Promise<CameraDevice> {
    const response: AxiosResponse<ApiResponse<CameraDevice>> = await axiosClient.post(
      API_ENDPOINTS.CAMERAS,
      data,
      { signal },
    );
    return response.data?.data as CameraDevice;
  }

  static async update(
    id: number | string,
    data: UpdateCameraDevicePayload,
    signal?: AbortSignal,
  ): Promise<CameraDevice> {
    const response: AxiosResponse<ApiResponse<CameraDevice>> = await axiosClient.patch(
      `${API_ENDPOINTS.CAMERAS}/${id}`,
      data,
      { signal },
    );
    return response.data?.data as CameraDevice;
  }

  static async delete(id: number | string, signal?: AbortSignal): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${API_ENDPOINTS.CAMERAS}/${id}`,
      { signal },
    );
    return !!response.data?.success;
  }
}
