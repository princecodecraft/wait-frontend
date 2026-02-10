import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';

export interface Brand {
    id: number;
    name: string;
    createdAt?: string;
    updatedAt?: string;
}

export interface VehicleModel {
    id: number;
    name: string;
    brand_id: number;
    brand: {
        id: number;
        name: string;
    };
    year: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateBrandPayload {
    name: string;
}

export interface CreateModelPayload {
    name: string;
    brand_id: number;
    year: number;
}

export interface ModelQuery {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: string;
    order?: 'ASC' | 'DESC';
}

export class MakeModelService {
    static async fetchBrands(signal?: AbortSignal): Promise<Brand[]> {
        const response: AxiosResponse<ApiResponse<Brand[]>> = await axiosClient.get(
            API_ENDPOINTS.BRANDS,
            { signal }
        );
        return response.data?.data || [];
    }

    static async createBrand(data: CreateBrandPayload): Promise<Brand> {
        const response: AxiosResponse<ApiResponse<Brand>> = await axiosClient.post(
            API_ENDPOINTS.BRANDS,
            data
        );
        return response.data?.data as Brand;
    }

    static async fetchModels(query: ModelQuery): Promise<PaginatedData<VehicleModel>> {
        const response: AxiosResponse<ApiResponse<PaginatedData<VehicleModel>>> = await axiosClient.get(
            API_ENDPOINTS.MODELS,
        );

        const payload = response.data?.data;
        if (Array.isArray(payload)) {
            return {
                data: payload,
                total: payload.length,
                page: query.page || 1,
                limit: query.limit || 10,
                totalPages: Math.ceil(payload.length / (query.limit || 10)),
            };
        }

        return payload as PaginatedData<VehicleModel>;
    }

    static async createModel(data: CreateModelPayload): Promise<VehicleModel> {
        const response: AxiosResponse<ApiResponse<VehicleModel>> = await axiosClient.post(
            API_ENDPOINTS.MODELS,
            data
        );
        return response.data?.data as VehicleModel;
    }

    static async deleteModel(id: number | string): Promise<boolean> {
        const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
            `${API_ENDPOINTS.MODELS}/${id}`,
        );
        return !!response.data?.success;
    }
}
