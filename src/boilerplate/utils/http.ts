/** fetch wrapper with base URL, bearer token, timeout and ApiError. Use when calling a JSON REST API. */
import { retrieve } from "./cache"
import { CacheKeys } from "./constants"
import { ApiError, ErrorCodes, fallbackMessage } from "./errorCodes"
import { getSessionId, Logger } from "./logger"

type HttpConfig = {
  /** Prepended to relative URLs, e.g. "https://api.example.com". */
  baseUrl: string
  /** Return the bearer token (or null when signed out). Defaults to CacheKeys.token in localStorage. */
  getToken: () => string | null | Promise<string | null>
  timeoutMs: number
}

const config: HttpConfig = { baseUrl: "", getToken: () => retrieve(CacheKeys.token), timeoutMs: 30_000 }

export function configureHttp(options: Partial<HttpConfig>) {
  Object.assign(config, options)
}

type RequestOptions = {
  method: "DELETE" | "GET" | "PATCH" | "POST" | "PUT"
  body?: object
  /** Sent as multipart (the browser sets Content-Type and boundary). */
  form?: FormData
  /** Overrides the configured timeout for this request. */
  timeoutMs?: number
}

/** Error bodies are `{ status, code, message, reason? }`; without them, API-<status> and statusText stand in. */
async function errorFrom(response: Response): Promise<ApiError> {
  let message = response.statusText || fallbackMessage
  let reason: string | undefined
  let code: string | undefined
  try {
    const body = (await response.json()) as { code?: unknown; message?: unknown; reason?: unknown }
    if (typeof body.message === "string" && body.message) message = body.message
    if (typeof body.code === "string" && body.code) code = body.code
    if (typeof body.reason === "string" && body.reason) reason = body.reason
  }
  catch { /* body wasn't JSON */ }
  return new ApiError(response.status, message, reason, code)
}

async function request<T>(path: string, { body, form, method, timeoutMs }: RequestOptions): Promise<T> {
  const url = /^https?:\/\//.test(path) ? path : `${config.baseUrl}${path}`
  const token = await config.getToken()
  const headers = new Headers({
    Accept: "application/json",
    "X-Request-ID": crypto.randomUUID(),
    "X-Session-ID": getSessionId(),
  })
  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (!form) headers.set("Content-Type", "application/json")

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs ?? config.timeoutMs)
  try {
    const response = await fetch(url, {
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
      credentials: "include",
      headers,
      method,
      signal: controller.signal,
    })
    if (!response.ok) throw await errorFrom(response)
    // 201/204 and other empty responses
    if (response.status === 204 || response.headers.get("content-length") === "0") return {} as T
    try { return (await response.json()) as T }
    catch (error) {
      // Only a parse failure is the server's fault; a timeout or dropped connection mid-body is handled below.
      if (error instanceof SyntaxError) throw new ApiError(response.status, "The server returned an invalid response.")
      throw error
    }
  }
  catch (error) {
    const apiError = toApiError(error)
    Logger.error(apiError.code, `${method} ${url} failed: ${apiError.message}`)
    throw apiError
  }
  finally {
    clearTimeout(timer)
  }
}

/** Anything that isn't already an ApiError is a network failure or the client's own timeout, both status 0. */
function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof DOMException && error.name === "AbortError") {
    return new ApiError(0, "The request timed out.", undefined, ErrorCodes.api.timeout)
  }
  return new ApiError(0, "Could not reach the server. Check your connection.")
}

const http = {
  delete: <T = unknown>(url: string) => request<T>(url, { method: "DELETE" }),
  get: <T = unknown>(url: string) => request<T>(url, { method: "GET" }),
  patch: <T = unknown>(url: string, body: object) => request<T>(url, { body, method: "PATCH" }),
  post: <T = unknown>(url: string, body: object) => request<T>(url, { body, method: "POST" }),
  put: <T = unknown>(url: string, body: object) => request<T>(url, { body, method: "PUT" }),
  /** POST a FormData body (file uploads). Defaults to a 1-hour timeout. */
  upload: <T = unknown>(url: string, form: FormData, timeoutMs = 3_600_000) => request<T>(url, { form, method: "POST", timeoutMs }),
}

export default http
