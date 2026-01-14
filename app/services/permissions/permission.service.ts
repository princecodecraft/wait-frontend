// services/permissions/permission.service.ts

import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiResponse, PaginatedData } from '@/types/common.types';

/* ================= TYPES ================= */

export interface Permission {
  id: number;
  type: string;
  subject: string;
  action: string;
  scope: string | null;
  permissionKey?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreatePermissionPayload {
  type: string;
  subject: string;
  action: string;
  scope?: string | null;
  permissionKey?: string;
}

export interface UpdatePermissionPayload
  extends Partial<CreatePermissionPayload> {}

export interface PermissionQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortDir?: 'ASC' | 'DESC';
}

export interface PermissionListResponse {
  data: Permission[];
  total: number;
}
/* ================= SERVICE ================= */

export class PermissionService {
  /** Create */
  static async create(
    data: CreatePermissionPayload,
  ): Promise<Permission> {
    const response: AxiosResponse<ApiResponse<Permission>> =
      await axiosClient.post(API_ENDPOINTS.PERMISSIONS, data);

    return response.data?.data as Permission;
  }

  /** Update */
  static async update(
    id: number | string,
    data: UpdatePermissionPayload,
  ): Promise<Permission> {
    const response: AxiosResponse<ApiResponse<Permission>> =
      await axiosClient.patch(
        `${API_ENDPOINTS.PERMISSIONS}/${id}`,
        data,
      );

    return response.data?.data as Permission;
  }

  /** Fetch by ID */
 static async fetchById(
  id: number | string,
  signal?: AbortSignal,
): Promise<Permission> {
  const response = await axiosClient.get(
    `${API_ENDPOINTS.PERMISSIONS}/${id}`,
    { signal },
  );

  return response.data?.data ?? response.data;
}

static async fetchList(
  query: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
    q?: string;
  } = {},
  signal?: AbortSignal,
): Promise<{ data: Permission[]; total: number }> {
  const response = await axiosClient.get(API_ENDPOINTS.PERMISSIONS, {
    params: {
      sortBy: query.sortBy ?? 'id',
      sortDir: query.sortDir ?? 'DESC',
      q: query.q,
    },
    signal,
  });

  const raw = response.data?.data;

  const allData: Permission[] = Array.isArray(raw?.data)
    ? raw.data
    : Array.isArray(raw)
    ? raw
    : [];

  const limit = query.limit ?? 10;
  const page = query.page ?? 1;
  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    data: allData.slice(start, end), // ✅ page data
    total: allData.length,           // ✅ FULL COUNT
  };
}
  /** Delete */
  static async delete(
    id: number | string,
    signal?: AbortSignal,
  ): Promise<boolean> {
    const response: AxiosResponse<ApiResponse<unknown>> =
      await axiosClient.delete(
        `${API_ENDPOINTS.PERMISSIONS}/${id}`,
        { signal },
      );

    return !!response.data?.success;
  }
}