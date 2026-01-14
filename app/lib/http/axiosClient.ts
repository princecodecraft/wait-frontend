import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import {
  clearAuthCookies,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setAuthCookies,
} from '@/lib/auth-cookies';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { ApiError } from '@/lib/http/response.types';
import { ENV } from '@/lib/env';

let isRefreshing = false;
let failedQueue: {
  resolve: (token: string | null) => void;
  reject: (error: AxiosError) => void;
}[] = [];

const processQueue = (error: AxiosError | null, token: string | null = null) => {
  failedQueue.forEach(p => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

const rawBase = ENV.API_HOST;
const baseURL = rawBase ? rawBase.replace(/\/+$/, '') : 'http://localhost:3000';

export const axiosClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
  timeout: ENV.API_TIMEOUT,
});

axiosClient.interceptors.request.use(
  config => {
    const token = getAccessToken();
    if (token && !config.headers['Authorization']) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

axiosClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    if (!original) return Promise.reject(error);
    const status = error.response?.status;
    const data = error.response?.data as any;
    console.log('Axios response error:', { status, data });
    if (status === 401 && !original._retry) {
      original._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const rt = getRefreshToken();
          console.log('Attempting token refresh with refresh token:', rt);
          if (rt) {
            const refreshResp = await axios.post(
              `${baseURL}${API_ENDPOINTS.REFRESH}`,
              {
                refreshToken: rt,
              },
              // { headers: { Authorization: `Bearer ${rt}` } },
            );
            const newAccess = refreshResp.data?.data?.accessToken;
            const newRefresh = refreshResp.data?.data?.refreshToken;
            if (newAccess) {
              // setAccessToken(newAccess);
              if (newRefresh) {
                setAuthCookies(newAccess, newRefresh, true);
              } else {
                setAccessToken(newAccess);
              }
              axiosClient.defaults.headers.common['Authorization'] = `Bearer ${newAccess}`;
              processQueue(null, newAccess);
              return axiosClient(original);
            }
          } else {
            clearAuthCookies();
            // window.location.href = '/login';
            return Promise.reject(error);
          }
          processQueue(null, null);
        } catch (e) {
          processQueue(e as AxiosError, null);
        } finally {
          isRefreshing = false;
        }
      }
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: async token => {
            if (token) {
              original.headers = original.headers || {};
              original.headers['Authorization'] = `Bearer ${token}`;
              try {
                const r = await axiosClient(original);
                resolve(r);
              } catch (e2) {
                reject(e2);
              }
            } else {
              reject(error);
            }
          },
          reject: err => reject(err),
        });
      });
    }

    throw new ApiError({
      status: status || 500,
      code: data?.code || 'HTTP_ERROR',
      message: data?.message || error.message || 'Request failed',
      details: data?.errors,
    });
  },
);
