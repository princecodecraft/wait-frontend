import { AxiosResponse } from 'axios';
import { State, District, Commissionary } from '@/types/warehouse.types';
import { PaginatedData, ApiResponse } from '@/types/common.types';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

export class StateService {
  static async fetchStates(signal?: AbortSignal): Promise<State[]> {
    const res: AxiosResponse<ApiResponse<PaginatedData<State>>> = await axiosClient.get(
      API_ENDPOINTS.STATES,
      { signal },
    );
    return res.data?.data?.data ?? [];
  }

  static async fetchDistrictsOfState(
    stateId: number | string,
    signal?: AbortSignal,
  ): Promise<District[]> {
    const response: AxiosResponse<ApiResponse<PaginatedData<District>>> = await axiosClient.get(
      `${API_ENDPOINTS.DISTRICTS}?stateId=${stateId}&page=0`,
      { signal },
    );
    return response.data?.data?.data || [];
  }

  static async fetchCommissionariesOfState(
    stateId: string | number,
    signal?: AbortSignal,
  ): Promise<Commissionary[]> {
    const res: AxiosResponse<ApiResponse<PaginatedData<Commissionary>>> = await axiosClient.get(
      `${API_ENDPOINTS.COMMISSIONARIES}`,
      { params: { stateId }, signal },
    );
    return res.data?.data?.data ?? [];
  }
}
