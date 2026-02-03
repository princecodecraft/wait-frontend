import axios from 'axios';
import { ENV } from '@/lib/env';

export const axiosOnvifClient = axios.create({
  baseURL: ENV.ONVIF_API_HOST || '/api',
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosOnvifClient.interceptors.response.use(
  response => response,
  error => Promise.reject(error),
);

