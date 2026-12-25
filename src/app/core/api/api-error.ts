export interface ApiErrorPayload {
  readonly code?: string;
  readonly detail?: string;
  readonly error?: string;
  readonly message?: string;
  readonly traceId?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
    readonly traceId?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
