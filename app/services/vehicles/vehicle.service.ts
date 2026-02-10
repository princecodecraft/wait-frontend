import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse } from '@/types/common.types';
import { Vehicle, VehicleQuery } from '@/types/vehicle.types';

export interface CreateVehiclePayload {
  truckNumber: string;
  vehicleImage?: string | null;
  numberPlateImage?: string | null;
  make?: string | null;
  model?: string | null;
  modelId?: number | null;
  tareWeight?: number | null;
  maxCapacity?: number | null;
  isInContract?: boolean;
  yearOfRegistration?: number | null;
  pollutionExpiryDate?: string | null;
  updateType?: string;
  description?: string | null;
  isActive?: boolean;
}

export interface UpdateVehiclePayload extends Partial<CreateVehiclePayload> { }

export class VehicleService {
  static async fetchList(query: VehicleQuery): Promise<{
    data: Vehicle[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const response: AxiosResponse<any> = await axiosClient.get(API_ENDPOINTS.VEHICLES, {
      params: query,
    });
    const payload = response.data?.data;
    // console.log('VehicleService.fetchList payload:', payload);
    return {
      data: payload?.data || [],
      total: Number(payload?.total) || 0,
      page: Number(payload?.page) || query.page || 1,
      limit: Number(payload?.limit) || query.limit || 10,
      totalPages: Number(payload?.totalPages) || 0,
    };
  }

  static async fetchById(id: number | string): Promise<Vehicle> {
    const response: AxiosResponse<ApiResponse<Vehicle>> = await axiosClient.get(
      `${API_ENDPOINTS.VEHICLES}/${id}`,
    );
    return response.data?.data as Vehicle;
  }

  static async create(payload: CreateVehiclePayload): Promise<Vehicle> {
    const response: AxiosResponse<ApiResponse<Vehicle>> = await axiosClient.post(
      API_ENDPOINTS.VEHICLES,
      payload,
    );
    return response.data?.data as Vehicle;
  }

  static async update(id: number | string, payload: UpdateVehiclePayload): Promise<Vehicle> {
    const response: AxiosResponse<ApiResponse<Vehicle>> = await axiosClient.patch(
      `${API_ENDPOINTS.VEHICLES}/${id}`,
      payload,
    );
    return response.data?.data as Vehicle;
  }

  static async delete(id: number | string): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
      `${API_ENDPOINTS.VEHICLES}/${id}`,
    );
    return !!response.data?.success;
  }
}
