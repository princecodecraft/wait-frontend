import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';
import {
    CreateSectionPayload,
    Section,
    SectionQuery,
    UpdateSectionPayload,
} from '@/types/section.types';

export class SectionService {
    static async create(data: CreateSectionPayload): Promise<Section> {
        const response: AxiosResponse<ApiResponse<Section>> = await axiosClient.post(
            API_ENDPOINTS.SECTIONS,
            data,
        );
        return response.data?.data as Section;
    }

    static async update(id: number | string, data: UpdateSectionPayload): Promise<Section> {
        const response: AxiosResponse<ApiResponse<Section>> = await axiosClient.patch(
            `${API_ENDPOINTS.SECTIONS}/${id}`,
            data,
        );
        return response.data?.data as Section;
    }

    static async fetchById(id: number | string): Promise<Section> {
        const response: AxiosResponse<ApiResponse<any>> = await axiosClient.get(
            `${API_ENDPOINTS.SECTIONS}/${id}`,
        );
        return response.data?.data as Section;
    }

    static async fetchList(query: SectionQuery): Promise<PaginatedData<Section>> {
        const response: AxiosResponse<ApiResponse<PaginatedData<Section> | Section | Section[]>> =
            await axiosClient.get(API_ENDPOINTS.SECTIONS, { params: query });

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
            return payload as PaginatedData<Section>;
        } else if (payload && typeof payload === 'object') {
            return {
                data: [payload as Section],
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
            `${API_ENDPOINTS.SECTIONS}/${id}`,
        );
        return !!response.data?.success;
    }
}
