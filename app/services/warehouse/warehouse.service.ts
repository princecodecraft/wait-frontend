import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import { Shed } from '@/types/shed.types';

export interface Warehouse {
  id: number;
  warehouseName: string;
  warehouseCode?: string;
  warehouseType: string;
  warehouseAddress: string;
  pincode: number;
  latitude?: number | string | null;
  longitude?: number | string | null;
  warehouseMedia?: string[] | null;
  warehouseDetail?: string | null;
  isMultiShed: boolean;
  isDividedInSections: boolean;
  landArea?: number | string | null;
  warehouseLength?: number | string | null;
  warehouselength?: number | string | null; // Database often returns lowercase
  warehouseWidth?: number | string | null;
  warehouseWidth_alt?: number | string | null; // Compatibility
  warehouseHeight?: number | string | null;
  warehouseHeight_alt?: number | string | null; // Compatibility
  storageCapacity?: number | string | null;
  bagsPresent?: number | string | null;
  maxCapacityBags?: number | string | null;
  avgQuintalPerMt?: number | string | null;
  currentWeight?: number | string | null;
  currentweight?: number | string | null; // Database lowercase
  stateId: number;
  districtId: number;
  commissionaryId?: number | null;
  inchargeUserId: number;
  inchargesId?: number;
  mapImages?: string[] | null;
  grossStorageVolume?: number | string | null;
  grosstorageVolume?: number | string | null; // Database lowercase
  maxNoOfBags?: number | string | null;
  currentNoOfBags?: number | string | null;
  maxWeight?: number | string | null;
  createdAt?: string;
  updatedAt?: string;
  isActive?: boolean;
  sheds?: Shed[];
}

export interface CreateWarehousePayload {
  warehouseName: string;
  warehouseCode: string;
  warehouseType: string;
  warehouseAddress: string;
  pincode: number;
  latitude?: number | string | null;
  longitude?: number | string | null;
  warehouseMedia?: string[] | null;
  warehouseDetail?: string | null;
  isMultiShed: boolean;
  isDividedInSections: boolean;
  landArea?: number | string | null;
  warehouseLength?: number | string | null;
  warehouselength?: number | string | null;
  warehouseWidth?: number | string | null;
  warehouseHeight?: number | string | null;
  storageCapacity?: number | string | null;
  bagsPresent?: number | string | null;
  maxCapacityBags?: number | string | null;
  avgQuintalPerMt?: number | string | null;
  currentWeight?: number | string | null;
  currentweight?: number | string | null;
  stateId: number;
  districtId: number;
  commissionaryId?: number | null;
  inchargeUserId: number | null;
  mapImages?: string[] | null;
  grossStorageVolume?: number | string | null;
  grosstorageVolume?: number | string | null;
  maxNoOfBags?: number | string | null;
  currentNoOfBags?: number | string | null;
  maxWeight?: number | string | null;
}

export interface UpdateWarehousePayload extends Partial<CreateWarehousePayload> { }

export interface WarehouseQuery {
  page?: number;
  limit?: number;
  search?: string;
  stateId?: number;
  districtId?: number;
  commissionaryId?: number;
  warehouseType?: string;
  inchargeUserId?: number;
}

export class WarehouseService {
  static async create(data: CreateWarehousePayload): Promise<Warehouse> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.post(
      API_ENDPOINTS.WAREHOUSE,
      data,
    );
    return (response.data?.data?.data || response.data?.data) as Warehouse;
  }

  static async update(id: number | string, data: UpdateWarehousePayload): Promise<Warehouse> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.patch(
      `${API_ENDPOINTS.WAREHOUSE}/${id}`,
      data,
    );
    return (response.data?.data?.data || response.data?.data) as Warehouse;
  }

  static async fetchById(id: number | string, token?: string): Promise<Warehouse> {
    const url = `${API_ENDPOINTS.WAREHOUSE}/${id}`;
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(url, {
      headers,
    });
    return response.data?.data?.data as Warehouse;
  }

  static async fetchList(query: WarehouseQuery): Promise<any> {
    const response: AxiosResponse<ApiResponse<PaginatedData<Warehouse>>> = await axiosClient.get(
      API_ENDPOINTS.WAREHOUSE,
      { params: query },
    );
    const payload = response.data?.data;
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
      `${API_ENDPOINTS.WAREHOUSE}/${id}`,
    );
    return !!response.data?.success;
  }

  static async fetchWarehouseDevices(warehouseId: number | string): Promise<any> {
    const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
      `${API_ENDPOINTS.WAREHOUSE}/${warehouseId}/devices`,
    );
    return response.data?.data?.data;
  }
}
