import { AxiosResponse } from 'axios';
import { State, District, Commissionary } from '@/types/warehouse.types';
import { PaginatedData, ApiResponse } from '@/types/common.types';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

export class StateService {
  static async fetchStates(): Promise<State[]> {
    const response: AxiosResponse<ApiResponse<PaginatedData<State>>> = await axiosClient.get(
      API_ENDPOINTS.STATES
    );
    return response.data?.data?.data || [];
  }

  static async fetchDistrictsOfState(stateId: number | string): Promise<District[]> {
    const response: AxiosResponse<ApiResponse<PaginatedData<District>>> = await axiosClient.get(
      `${API_ENDPOINTS.DISTRICTS}?stateId=${stateId}&page=0`
    );
    return response.data?.data?.data || [];
  }

  static async fetchCommissionariesOfState(stateId: number | string): Promise<Commissionary[]> {
    const response: AxiosResponse<ApiResponse<PaginatedData<Commissionary>>> = await axiosClient.get(
      `${API_ENDPOINTS.COMMISSIONARIES}?stateId=${stateId}&page=0`
    );
    return response.data?.data?.data || [];
  }
}
