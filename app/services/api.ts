import {
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  SignUpRequest,
} from '@/types/login.types';
import axios, { AxiosResponse, AxiosError } from 'axios';

export interface ApiError {
  message: string;
  status: number;
  data?: any;
}

export interface ApiResponse<T = any> {
  data: T;
  message: string;
  success: boolean;
}

// Base API configuration
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  config => {
    // Get token from cookies or localStorage if needed
    const token =
      typeof window !== 'undefined'
        ? document.cookie
            .split('; ')
            .find(row => row.startsWith('token='))
            ?.split('=')[1]
        : null;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response: AxiosResponse | any) => response,
  (error: AxiosError | any) => {
    const apiError: ApiError = {
      message: error.response?.data?.message || error.message || 'An error occurred',
      status: error.response?.status || 500,
      data: error.response?.data,
    };

    // Handle 401 unauthorized
    if (error.response?.status === 401) {
      // Clear token and redirect to login
      if (typeof window !== 'undefined') {
        document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
        window.location.href = '/login';
      }
    }

    return Promise.reject(apiError);
  },
);

// API Service Class
class ApiService {
  // Authentication methods
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
    return response.data.data;
  }

  async signup(userData: SignUpRequest): Promise<ApiResponse> {
    const response = await apiClient.post<ApiResponse>('/auth/signup', userData);
    return response.data;
  }

  async forgotPassword(email: ForgotPasswordRequest): Promise<ApiResponse> {
    const response = await apiClient.post<ApiResponse>('/auth/forgot-password', email);
    return response.data;
  }

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  }

  async refreshToken(): Promise<{ token: string }> {
    const response = await apiClient.post<ApiResponse<{ token: string }>>('/auth/refresh');
    return response.data.data;
  }

  // User methods
  async getProfile(): Promise<any> {
    const response = await apiClient.get<ApiResponse>('/user/profile');
    return response.data.data;
  }

  async updateProfile(userData: any): Promise<ApiResponse> {
    const response = await apiClient.put<ApiResponse>('/user/profile', userData);
    return response.data;
  }

  // Generic CRUD methods
  async get<T = any>(endpoint: string, params?: any): Promise<T> {
    const response = await apiClient.get<ApiResponse<T>>(endpoint, { params });
    return response.data.data;
  }

  async post<T = any>(endpoint: string, data?: any): Promise<T> {
    const response = await apiClient.post<ApiResponse<T>>(endpoint, data);
    return response.data.data;
  }

  async put<T = any>(endpoint: string, data?: any): Promise<T> {
    const response = await apiClient.put<ApiResponse<T>>(endpoint, data);
    return response.data.data;
  }

  async patch<T = any>(endpoint: string, data?: any): Promise<T> {
    const response = await apiClient.patch<ApiResponse<T>>(endpoint, data);
    return response.data.data;
  }

  async delete<T = any>(endpoint: string): Promise<T> {
    const response = await apiClient.delete<ApiResponse<T>>(endpoint);
    return response.data.data;
  }

  // File upload method
  async uploadFile(
    endpoint: string,
    file: File,
    onProgress?: (progress: number) => void,
  ): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post<ApiResponse>(endpoint, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: progressEvent => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });

    return response.data.data;
  }
}

// Export singleton instance
export const apiService = new ApiService();

// Export the axios instance for direct use if needed
export { apiClient };

// Helper function to handle API errors consistently
export const handleApiError = (error: ApiError): string => {
  if (error.status >= 500) {
    return 'Server error occurred. Please try again later.';
  }

  if (error.status === 404) {
    return 'Requested resource not found.';
  }

  if (error.status === 403) {
    return 'You do not have permission to perform this action.';
  }

  if (error.status === 401) {
    return 'Please log in to continue.';
  }

  return error.message || 'An unexpected error occurred.';
};
