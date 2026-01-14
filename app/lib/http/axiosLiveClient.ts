import axios from 'axios';
import { ENV } from '@/lib/env';
export const axiosLiveClient = axios.create({
  baseURL: ENV.LIVE_CLIENT_API_HOST,
  timeout: 15000,
});
