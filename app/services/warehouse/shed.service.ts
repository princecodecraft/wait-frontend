import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import { CreateShedPayload, Shed, ShedQuery, UpdateShedPayload } from '@/types/shed.types';

export class ShedService {
    static async create(data: CreateShedPayload): Promise<Shed> {
        const response: AxiosResponse<ApiResponse<Shed>> = await axiosClient.post(
            API_ENDPOINTS.SHEDS,
            data,
        );
        return response.data?.data as Shed;
    }

    static async update(id: number | string, data: UpdateShedPayload): Promise<Shed> {
        const response: AxiosResponse<ApiResponse<Shed>> = await axiosClient.patch(
            `${API_ENDPOINTS.SHEDS}/${id}`,
            data,
        );
        return response.data?.data as Shed;
    }

    static async fetchById(id: number | string): Promise<Shed> {
        const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
            `${API_ENDPOINTS.SHEDS}/${id}`,
        );
        return response.data?.data as Shed;
    }

    static async fetchList(query: ShedQuery): Promise<PaginatedData<Shed>> {
        const response: AxiosResponse<ApiResponse<PaginatedData<Shed> | Shed | Shed[]>> =
            await axiosClient.get(API_ENDPOINTS.SHEDS, { params: query });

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
            return payload as PaginatedData<Shed>;
        } else if (payload && typeof payload === 'object') {
            return {
                data: [payload as Shed],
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
            `${API_ENDPOINTS.SHEDS}/${id}`,
        );
        return !!response.data?.success;
    }
}
