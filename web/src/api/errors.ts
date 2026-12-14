export type ApiErrorCode =
  | 'date_and_group_size_required'
  | 'not_found'
  | 'too_soon'
  | 'slot_unavailable'
  | 'group_too_large'
  | 'invalid_request'
  | 'invalid_token';

/** The API's `{code, message}` error with its HTTP status. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string = code,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
