import axios from 'axios';
import { ApiError } from './response.types';
import { ENV } from '../env';
import { getAccessToken } from '../auth-cookies';

export const axiosClient = axios.create({
  baseURL: ENV.API_HOST,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getAccessToken()}`,
  },
});

axiosClient.interceptors.response.use(
  response => response,
  error => {
    if (!error.response) {
      throw new ApiError({
        status: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: error.message || 'Network error',
        details: error,
      });
    }
    const { status, data } = error.response as {
      status: number;
      data?: { code?: string; message?: string; errors?: unknown };
    };
    throw new ApiError({
      status,
      code: data?.code || 'HTTP_ERROR',
      message: data?.message || error.message || 'Request failed',
      details: data?.errors,
    });
  },
);
