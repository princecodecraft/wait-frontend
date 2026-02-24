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
            await axiosClient.get(API_ENDPOINTS.GATES, { params: query });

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
            return payload as PaginatedData<Gate>;
        } else if (payload && typeof payload === 'object') {
            return {
                data: [payload as Gate],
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
            `${API_ENDPOINTS.GATES}/${id}`,
        );
        return !!response.data?.success;
    }
}
