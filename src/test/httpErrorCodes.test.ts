import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { ErrorCodes } from "@/boilerplate/utils/errorCodes"
import http, { configureHttp } from "@/boilerplate/utils/http"

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" }, status })

describe("http error codes", () => {
  const fetchMock = vi.fn()
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal("fetch", fetchMock)
    configureHttp({ baseUrl: "https://api.test", getToken: () => null, timeoutMs: 30_000 })
  })
  afterEach(() => vi.unstubAllGlobals())

  it("takes the code from the error body over the status", async () => {
    fetchMock.mockResolvedValue(json({ code: "API-409", message: "Taken" }, 422))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ code: "API-409", status: 422 })
  })

  it("uses API-<status> when the body has no code", async () => {
    fetchMock.mockResolvedValue(json({ message: "No" }, 405))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ code: "API-405", status: 405 })
  })

  it("uses API-<status> for a non-JSON error body", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 503, statusText: "Boom" }))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ code: "API-503", message: "Boom", status: 503 })
  })

  it("keeps the server's 408 apart from the client timeout", async () => {
    fetchMock.mockResolvedValue(json({ message: "Slow" }, 408))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ code: ErrorCodes.api.serverTimeout, status: 408 })
  })

  it("turns a network failure into status 0 CLIENT-NETWORK", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"))
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ code: ErrorCodes.api.network, status: 0 })
  })

  it.each([
    ["timeout", new DOMException("aborted", "AbortError"), ErrorCodes.api.timeout],
    ["dropped connection", new TypeError("network error"), ErrorCodes.api.network],
  ])("reports a %s while reading a 200 body as status 0", async (_name, failure, code) => {
    const response = json({})
    vi.spyOn(response, "json").mockRejectedValue(failure)
    fetchMock.mockResolvedValue(response)
    expect(await http.get("/a").catch((e: unknown) => e)).toMatchObject({ code, status: 0 })
  })

  it("rejects a 200 with a non-JSON body as an invalid response", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 200 }))
    expect(await http.get("/a").catch((e: unknown) => e))
      .toMatchObject({ message: "The server returned an invalid response.", status: 200 })
  })
})
