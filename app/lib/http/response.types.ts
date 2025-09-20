export type BaseErrorResponse = {
  statusCode: number;
  success: false;
  code: string; //"VALIDATION_ERROR", "CONFLICT_ERROR", etc.
  message: string;
  errors?: unknown; // validation array or any extra error payload
};

export type BaseSuccessResponse<T = unknown> = {
  statusCode: number;
  success: true;
  code: string; // "SUCCESS"
  message: string;
  data: T;
};

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(init: { status: number; code: string; message: string; details?: unknown }) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.details = init.details;
  }
}
