import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';

export type UserListItem = {
  id: number;
  fullName: string;
  email?: string;
  mobile?: string;
  designation?: string;
};

type ListParams = {
  isActive?: boolean;
  role?: string;
  page?: number;
  limit?: number;
  populate?: string;
};

export class UsersService {
  static async fetchUsers(params: ListParams = {}): Promise<UserListItem[]> {
    const qs = new URLSearchParams();
    if (params.isActive !== undefined) qs.set('isActive', String(params.isActive));
    if (params.role) qs.set('role', params.role);
    if (params.page !== undefined) qs.set('page', String(params.page));
    if (params.limit !== undefined) qs.set('limit', String(params.limit));
    if (params.populate) qs.set('populate', params.populate);
    const url = `${API_ENDPOINTS.USERS}${qs.toString() ? `?${qs.toString()}` : ''}`;
    const res: AxiosResponse<
      ApiResponse<PaginatedData<UserListItem> | { data: UserListItem[] } | UserListItem[]>
    > = await axiosClient.get(url);
    const payload = res.data?.data as any;
    if (Array.isArray(payload)) return payload;
    if (payload?.data && Array.isArray(payload.data)) return payload.data;
    if (payload?.data?.data && Array.isArray(payload.data.data)) return payload.data.data;
    return [];
  }
  static async fetchById(userId: number | string, populate = 'roles.permissions') {
    const res = await axiosClient.get(`${API_ENDPOINTS.USERS}/${userId}`, {
      params: { populate },
    });

    const raw = res.data?.data?.data ?? res.data?.data ?? res.data;

    return Array.isArray(raw) ? raw[0] : raw;
  }
  static async deleteById(id: number | string): Promise<boolean> {
    const res = await axiosClient.delete(`${API_ENDPOINTS.USERS}/${id}`);
    return !!res.data?.success;
  }
}
