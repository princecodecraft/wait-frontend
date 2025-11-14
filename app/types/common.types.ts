import { State } from '@/types/warehouse.types';

export interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  code: string;
  message: string;
  data: T;
}

export interface PaginatedData<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type StatesApiResponse = ApiResponse<PaginatedData<State>>;
