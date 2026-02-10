import { USE_MOCK_NVR } from '@/lib/nvr/nvr.config';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { streamAxios } from '@/lib/http/axiosStreamClient'; // <-- use the streaming axios

/* ---------- TYPES ---------- */

export interface AddStreamingPayload {
  name: string;
  rtsp: string;
}

/* ---------- SERVICE ---------- */

export class StreamingService {
  /**
   * ADD STREAM (fire & forget)
   */
  static async addStream(data: AddStreamingPayload, signal?: AbortSignal): Promise<any> {
    const response = await streamAxios.put(
      API_ENDPOINTS.STREAMING_ADD,
      null, // No body
      {
        params: {
          name: data.name,
          rtsp: data.rtsp,
        },
      },
    );
    return response.data;
  }

  /**
   * DELETE STREAM (camera name in query param)
   * example: /cameras/delete?name=CAM_1
   */
  static async deleteStream(cameraName: string, signal?: AbortSignal): Promise<void> {
    await streamAxios.delete(
      `${API_ENDPOINTS.STREAMING_DELETE}/${encodeURIComponent(cameraName)}`,
      { signal },
    );
  }

  /**
   * HLS URL (optional / mock)
   */
  static getHlsUrl(cameraName: string): string {
    if (USE_MOCK_NVR) {
      return `https://stream.indicsoft.com/api/stream.m3u8?src=${cameraName}`;
    }
    return '';
  }
}

// import { USE_MOCK_NVR } from '@/lib/nvr/nvr.config';

// interface StreamPayload {
//   cameraName: string;
//   rtsp: string;
// }

// export class StreamingService {
//   static getHlsUrl(_: StreamPayload) {
//     if (USE_MOCK_NVR) {
//       return 'https://stream.indicsoft.com/api/stream.m3u8?src=cam2&mp4=flac';
//     }

//     // later: real API call
//     return '';
//   }
// }
