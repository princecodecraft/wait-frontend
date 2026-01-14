import { USE_MOCK_NVR } from '@/lib/nvr/nvr.config';

interface StreamPayload {
  cameraName: string;
  rtsp: string;
}

export class StreamingService {
  static getHlsUrl(_: StreamPayload) {
    if (USE_MOCK_NVR) {
      return 'https://stream.indicsoft.com/api/stream.m3u8?src=cam2&mp4=flac';
    }

    // later: real API call
    return '';
  }
}
