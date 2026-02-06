import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';

export interface VehicleModel {
    id: number;
    name: string;
    brand: string;
    year: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface CreateModelPayload {
    name: string;
    brand: string;
    year: number;
}

export interface ModelQuery {
    page?: number;
    limit?: number;
    search?: string;
}

export class ModelService {
    static async create(data: CreateModelPayload): Promise<VehicleModel> {
        const response: AxiosResponse<ApiResponse<VehicleModel>> = await axiosClient.post(
            API_ENDPOINTS.MODELS,
            data,
        );
        return response.data?.data as VehicleModel;
    }

    static async update(
        id: number | string,
        data: Partial<CreateModelPayload>,
    ): Promise<VehicleModel> {
        const response: AxiosResponse<ApiResponse<VehicleModel>> = await axiosClient.patch(
            `${API_ENDPOINTS.MODELS}/${id}`,
            data,
        );
        return response.data?.data as VehicleModel;
    }

    static async fetchById(id: number | string): Promise<VehicleModel> {
        const response: AxiosResponse<ApiResponse<VehicleModel>> = await axiosClient.get(
            `${API_ENDPOINTS.MODELS}/${id}`,
        );
        return response.data?.data as VehicleModel;
    }

    static async fetchList(query: ModelQuery): Promise<PaginatedData<VehicleModel>> {
        const response: AxiosResponse<ApiResponse<PaginatedData<VehicleModel>>> =
            await axiosClient.get(API_ENDPOINTS.MODELS, { params: query });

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

    static async delete(id: number | string): Promise<boolean> {
        const response: AxiosResponse<ApiResponse<unknown>> = await axiosClient.delete(
            `${API_ENDPOINTS.MODELS}/${id}`,
        );
        return !!response.data?.success;
    }
}
