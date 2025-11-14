import qs from "qs";
import axios from 'axios';
import { ApiError } from './response.types';
import { ENV } from '../env';
import { getAccessToken } from '../auth-cookies';
import { getRefreshToken, setAuthCookies, clearAuthCookies } from '../auth-cookies';
import { API_ENDPOINTS } from './api-endpoints';
export const axiosClient = axios.create({
  baseURL: ENV.API_HOST,
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getAccessToken()}`,
  },
  paramsSerializer: (params) =>
    qs.stringify(params, { arrayFormat: "brackets" }),
});

let isRefreshing = false as boolean;
let queue: Array<(token: string | null) => void> = [];

const resolveQueue = (token: string | null) => {
  queue.forEach(cb => cb(token));
  queue = [];
};

axiosClient.interceptors.request.use(config => {
  const t = getAccessToken();
  if (t) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${t}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  response => response,
  async error => {
    if (!error.response) {
      throw new ApiError({
        status: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: error.message || 'Network error',
        details: error,
      });
    }
    const original = error.config || {};
    const { status, data } = error.response as {
      status: number;
      data?: { code?: string; message?: string; errors?: unknown };
    };

    if (status === 401 && !original._retry) {
      original._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const rt = getRefreshToken();
          const resp = await axiosClient.post(
            `${API_ENDPOINTS.REFRESH}`,
            {},
            {
              withCredentials: true,
              headers: rt ? { Authorization: `Bearer ${rt}` } : {},
            },
          );
          const at =
            resp.data?.data?.accessToken || resp.data?.accessToken || resp.data?.token || null;
          const rtt = resp.data?.data?.refreshToken || resp.data?.refreshToken || null;
          if (at && rtt) {
            setAuthCookies(at, rtt);
            isRefreshing = false;
            resolveQueue(at);
            original.headers = original.headers || {};
            original.headers.Authorization = `Bearer ${at}`;
            return axiosClient(original);
          } else {
            isRefreshing = false;
            resolveQueue(null);
            clearAuthCookies();
            if (typeof window !== 'undefined') window.location.href = '/login';
            throw new ApiError({
              status: 401,
              code: data?.code || 'HTTP_ERROR',
              message: data?.message || error.message || 'Request failed',
              details: data?.errors,
            });
          }
        } catch (e: any) {
          isRefreshing = false;
          resolveQueue(null);
          clearAuthCookies();
          if (typeof window !== 'undefined') window.location.href = '/login';
          throw new ApiError({
            status: 401,
            code: data?.code || 'HTTP_ERROR',
            message: data?.message || e?.message || 'Request failed',
            details: data?.errors,
          });
        }
      } else {
        const retry = new Promise((resolve, reject) => {
          queue.push(token => {
            if (token) {
              original.headers = original.headers || {};
              original.headers.Authorization = `Bearer ${token}`;
              resolve(axiosClient(original));
            } else {
              clearAuthCookies();
              if (typeof window !== 'undefined') window.location.href = '/login';
              reject(
                new ApiError({
                  status: 401,
                  code: data?.code || 'HTTP_ERROR',
                  message: data?.message || error.message || 'Request failed',
                  details: data?.errors,
                }),
              );
            }
          });
        });
        return retry;
      }
    }

    throw new ApiError({
      status,
      code: data?.code || 'HTTP_ERROR',
      message: data?.message || error.message || 'Request failed',
      details: data?.errors,
    });
  },
);
