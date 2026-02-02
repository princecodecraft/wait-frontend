import { axiosOnvifClient } from '@/lib/http/axiosOnvifClient';
import { USE_MOCK_NVR } from '@/lib/nvr/nvr.config';
import mockData from '@/../dataCamera.json';

export interface NvrCamera {
  camera_name: string;
  token: string;
  rtsp: string;
  port: string;
  channel: string;
  manufacturer: string;
  model: string;
  firmware: string;
}

export interface FetchNvrCamerasPayload {
  nvr_ip: string;
  port: number;
  username: string;
  password: string;
}

export class NvrService {
  static async fetchCameras(payload: FetchNvrCamerasPayload) {
    // if (USE_MOCK_NVR) {
    //   return {
    //     nvr_ip: payload.nvr_ip,
    //     camera_count: mockData.cameras.length,
    //     cameras: mockData.cameras as NvrCamera[],
    //   };
    // }

    const res = await axiosOnvifClient.post('/nvr/cameras', payload);
    return res.data;
  }
}
