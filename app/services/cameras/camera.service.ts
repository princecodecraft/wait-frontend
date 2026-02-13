import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import { CameraDevice, CameraDeviceQuery } from '@/types/camera.types';
import { Warehouse } from '@/services/warehouse/warehouse.service';

export interface CreateCameraDevicePayload {
  deviceName: string;
  deviceCode: string;
  deviceType: string;
  warehouseId?: number | null;
  warehouse?: Warehouse | null;
  stateId?: number | null;
  districtId?: number | null;
  location?: string | null;
  deviceTypeId?: number | null;
  deviceSubTypeId?: number | null;
  cameraMappingId?: number | null;
  isActive?: boolean;
  status?: string | null;
  firmwareVersion?: string | null;
  ipAddress?: string | null;
  manufacturer?: string | null;
  model?: string | null;
  channel?: string | null;
  token?: string | null;
  rtspUrl?: string | null;
  description?: string | null;
  config?: { [key: string]: any };
  configStreaming?: { [key: string]: any } | null;
}

export interface UpdateCameraDevicePayload extends Partial<CreateCameraDevicePayload> { }
export type CameraStreamResponse = {
  success: boolean;
  cameraId: number;
  type: 'hls';
  url: string;
};

export type CameraAssignableListItem = {
  id: number;
  deviceCode: string;
  deviceName: string;
  location: string | null;
  isActive: boolean;
  deviceStatus: string;
  warehouseId: number | null;
  rtspUrl: string | null;
  createdAt: string;
};

export type DeviceType = {
  id: number;
  key: string;
  value: string;
  isActive: boolean;
};

export type DeviceSubType = {
  id: number;
  key: string;
  value: string;
  deviceTypeId: number;
  isActive: boolean;
};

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

  // static async create(
  //   data: CreateCameraDevicePayload,
  //   signal?: AbortSignal,
  // ): Promise<CameraDevice> {
  //   const response: AxiosResponse<ApiResponse<CameraDevice>> = await axiosClient.post(
  //     API_ENDPOINTS.CAMERAS,
  //     data,
  //     { signal },
  //   );
  //   return response.data?.data as CameraDevice;
  // }
  static async create(
    data: CreateCameraDevicePayload | CreateCameraDevicePayload[],
    signal?: AbortSignal,
  ): Promise<CameraDevice | CameraDevice[]> {
    const response = await axiosClient.post(API_ENDPOINTS.CAMERAS, data, { signal });

    return response.data?.data;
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

  static async fetchAssignableCameras(
    params: {
      limit?: number;
      page?: number;
      search?: string;
      warehouseId?: number;
      onlyActive?: boolean;
      onlyUnassigned?: boolean;
    },
    signal?: AbortSignal,
  ): Promise<{ data: CameraAssignableListItem[]; total: number; limit: number; page: number }> {
    const response: AxiosResponse<any> = await axiosClient.get('/iot-devices/cameras', {
      params: {
        limit: params.limit ?? 0,
        page: params.page ?? 1,
        // search: params.search ?? '',
        warehouseId: params.warehouseId,
        isActive: params.onlyActive,
        // onlyActive: params.onlyActive ?? true,
        // onlyUnassigned: params.onlyUnassigned ?? true,
      },
      signal,
    });

    const payload = response.data || {};
    return {
      data: Array.isArray(payload.data) ? payload.data : [],
      total: Number(payload.total) || 0,
      limit: Number(payload.limit) || 0,
      page: Number(payload.page) || 1,
    };
  }

  static async startStream(cameraId: number, signal?: AbortSignal): Promise<CameraStreamResponse> {
    const response: AxiosResponse<CameraStreamResponse> = await axiosClient.get(
      `/camera-streaming/${cameraId}/start`,
      { signal },
    );
    return response.data as CameraStreamResponse;
  }

  static async fetchDeviceTypes(
    params?: { page?: number; limit?: number; isActive?: boolean },
    signal?: AbortSignal,
  ): Promise<{
    data: any[];
    total: number;
    page: number;
    limit: number;
  }> {
    const response = await axiosClient.get(API_ENDPOINTS.DEVICE_TYPE, {
      params,
      signal,
    });
    const payload = response.data?.data;
    return {
      data: payload?.data ?? [],
      total: payload.total ?? 0,
      page: payload.page ?? 1,
      limit: payload.limit ?? 10,
    };
  }

  static async fetchDeviceSubTypes(
    params: {
      deviceTypeId?: number;
      page?: number;
      limit?: number;
      isActive?: boolean;
    },
    signal?: AbortSignal,
  ): Promise<{ data: any[]; total: number; page: number; limit: number }> {
    const response = await axiosClient.get(API_ENDPOINTS.DEVICE_SUB_TYPE, { params, signal });
    const payload = response.data?.data;

    return {
      data: payload?.data ?? [],
      total: payload?.total ?? 0,
      page: payload?.page ?? 1,
      limit: payload?.limit ?? 10,
    };
  }
}
