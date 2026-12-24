/** Error codes, ApiError and status-to-code helpers. Use when logging errors or handling failed API calls. */
/**
 * Stable, greppable error codes. Pass them as the first argument to Logger so a log
 * line can be traced to a cause without parsing messages. Add your own groups
 * (e.g. `auth`, `billing`) next to `api` and `common`.
 */
export const ErrorCodes = {
  api: {
    // Server codes are `API-<status>` (the API contract); the keys below only name the common ones.
    badRequest: 'API-400',
    conflict: 'API-409',
    forbidden: 'API-403',
    network: 'CLIENT-NETWORK: Network error (no response)',
    notFound: 'API-404',
    rateLimited: 'API-429',
    serverTimeout: 'API-408',
    timeout: 'CLIENT-TIMEOUT: The client gave up waiting',
    unauthorized: 'API-401',
    validation: 'API-422',
  },
  common: {
    cacheParse: 'COM-CACHE-PARSE: Stored value is not valid JSON',
    cacheWrite: 'COM-CACHE-WRITE: Could not write to storage',
    missingProvider: 'COM-NO-PROVIDER: Hook used outside its provider',
    uncaughtException: 'COM-ALL-EXP: Uncaught Exception',
  },
} as const

export const fallbackMessage = 'Something went wrong. Please try again, or contact support if it keeps happening.'

/** Code for an HTTP status: `API-<status>` for any server status; 0 (no response) is CLIENT-NETWORK. */
export function errorCodeFromStatus(status: number): string {
  return status === 0 ? ErrorCodes.api.network : `API-${status}`
}

/** Throw this from your fetch wrapper; `code` is ready to hand to Logger. Status 0 means no server response. */
export class ApiError extends Error {
  code: string
  status: number
  /** Optional machine reason from the error body (`{ message, reason }`), e.g. "invalid_zip". */
  reason?: string

  constructor(status: number, message: string = fallbackMessage, reason?: string, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code ?? errorCodeFromStatus(status)
    this.reason = reason
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError
