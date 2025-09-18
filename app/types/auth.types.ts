export type LoginRequest = { email: string; password: string };

export type ApiEnvelope<T> = {
  statusCode: number;
  success: boolean;
  code: string;
  message: string;
  data: T;
};

export type LoginData = { otpToken: string; message: string };
export type VerifyOtpData = {
  accessToken: string;
  refreshToken: string;
  message: string;
};
export type RefreshData = {
  accessToken: string;
  refreshToken: string;
  message: string;
};
