import axios from 'axios';
import { ENV } from '@/lib/env';

export const streamAxios = axios.create({
  baseURL: ENV.STREAMING_API_HOST || 'https://live.indicsoft.com',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

streamAxios.interceptors.response.use(
  response => response,
  error => {
    console.error('Streaming API error:', error.response?.data || error.message);
    return Promise.reject(error);
  },
);
