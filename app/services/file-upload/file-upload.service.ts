import { AxiosResponse } from 'axios';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';

export interface UploadSingleResponse {
  key: string;
  url: string;
}

export class FileService {
  static async uploadSingle(
    file: File,
    params?: { bucket?: string; folder?: string; purpose?: string },
  ): Promise<UploadSingleResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response: AxiosResponse<{
      success: boolean;
      data: { success: boolean; data: UploadSingleResponse };
    }> = await axiosClient.post(API_ENDPOINTS.FILES_UPLOAD_SINGLE, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      params,
    });

    const uploadData = response.data?.data?.data;
    if (!uploadData?.key || !uploadData?.url)
      throw new Error('No key/url returned from upload API');
    return uploadData;
  }

  static async getFileUrl(key: string, bucket?: string): Promise<string> {
    // const response: AxiosResponse<{ success: boolean; data: { url: string } }> =
    const response: AxiosResponse<any> = await axiosClient.get(API_ENDPOINTS.FILES_GET_URL, {
      params: { key, bucket },
    });
    // console.log('getFileUrl response:', response.data?.data?.data?.url);
    if (!response.data?.data?.data?.url) throw new Error('No URL returned from getFileUrl API');
    return response.data?.data?.data?.url;
  }
}
