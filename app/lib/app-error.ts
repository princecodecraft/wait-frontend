export type BaseResponse<T = any> = {
  statusCode: number;
  success: boolean;
  code: string;
  message: string;
  data?: T;
  errors?: any;
};

export class AppError extends Error {
  status: number;
  code: string;
  payload?: any;

  constructor(status: number, code: string, message: string, payload?: any) {
    super(message);
    this.status = status;
    this.code = code;
    this.payload = payload;
  }
}
