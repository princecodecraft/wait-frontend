import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import { Chamber, CreateChamberPayload, UpdateChamberPayload, ChamberQuery } from '@/types/chamber.types';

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
            await axiosClient.get(API_ENDPOINTS.CHAMBERS, { params: query });

        const payload = response.data?.data;

        if (Array.isArray(payload)) {
            return {
                data: payload,
                total: payload.length,
                page: query.page || 1,
                limit: query.limit || 10,
                totalPages: Math.ceil(payload.length / (query.limit || 10)),
            };
        } else if (payload && 'data' in payload && Array.isArray((payload as any).data)) {
            return payload as PaginatedData<Chamber>;
        } else if (payload && typeof payload === 'object') {
            return {
                data: [payload as Chamber],
                total: 1,
                page: 1,
                limit: 10,
                totalPages: 1,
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
