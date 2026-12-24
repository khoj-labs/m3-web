import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ApiError, ErrorCodes } from "@/boilerplate/utils/errorCodes"
import http, { configureHttp } from "@/boilerplate/utils/http"

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, status })

describe("http", () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal("fetch", fetchMock)
    configureHttp({ baseUrl: "https://api.test", getToken: () => null, timeoutMs: 30_000 })
  })
  afterEach(() => vi.unstubAllGlobals())

  it("sends JSON with a content type", async () => {
    fetchMock.mockResolvedValue(json({ ok: true }))
    await http.post("/a", { x: 1 })
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("https://api.test/a")
    expect(init.body).toBe('{"x":1}')
    expect((init.headers as Headers).get("Content-Type")).toBe("application/json")
  })

  it("upload sends the FormData as is, without a content type", async () => {
    fetchMock.mockResolvedValue(json({ id: 1 }))
    const form = new FormData()
    form.append("file", new Blob(["hi"]), "a.txt")
    await http.upload("/imports", form)
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(init.body).toBe(form)
    expect(init.method).toBe("POST")
    expect((init.headers as Headers).has("Content-Type")).toBe(false)
  })

  it("upload defaults to a one-hour timeout, overridable", async () => {
    const spy = vi.spyOn(globalThis, "setTimeout")
    fetchMock.mockImplementation(async () => json({}))
    await http.upload("/a", new FormData())
    expect(spy.mock.calls.some(([, ms]) => ms === 3_600_000)).toBe(true)
    await http.upload("/a", new FormData(), 1234)
    expect(spy.mock.calls.some(([, ms]) => ms === 1234)).toBe(true)
    spy.mockRestore()
  })

  it("aborts after the configured timeout and reports status 0 CLIENT-TIMEOUT", async () => {
    vi.useFakeTimers()
    configureHttp({ timeoutMs: 50 })
    fetchMock.mockImplementation((_url: string, init: RequestInit) => new Promise((_resolve, reject) => {
      init.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")))
    }))
    const result = http.get("/slow").catch((e: unknown) => e)
    await vi.advanceTimersByTimeAsync(60)
    const error = await result
    vi.useRealTimers()
    expect(error).toMatchObject({ code: ErrorCodes.api.timeout, status: 0 })
  })

  it("passes message and reason from the error body", async () => {
    fetchMock.mockResolvedValue(json({ message: "Bad zip", reason: "invalid_zip" }, 422))
    const error = await http.get("/a").catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ message: "Bad zip", reason: "invalid_zip", status: 422 })
  })

  it("leaves reason undefined when the body has none or is not JSON", async () => {
    fetchMock.mockResolvedValueOnce(json({ message: "Nope" }, 400))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ message: "Nope", reason: undefined })
    fetchMock.mockResolvedValueOnce(new Response("<html>", { status: 500, statusText: "Boom" }))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ message: "Boom", reason: undefined })
  })

  it("ApiError reason is optional", () => {
    expect(new ApiError(404).reason).toBeUndefined()
    expect(new ApiError(404, "x", "gone").reason).toBe("gone")
  })
})
