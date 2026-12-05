import { act, cleanup, renderHook, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { type OffsetRequest, type OffsetPage, useOffsetList } from "@/boilerplate/utils/useOffsetList"

type Row = { id: number }

const rowsFor = ({ limit, offset }: OffsetRequest, count: number): Row[] =>
  Array.from({ length: Math.max(0, Math.min(limit, count - offset)) }, (_, i) => ({ id: offset + i }))

function serverWith(count: number, options: { sendTotal?: boolean } = {}) {
  return vi.fn(async (request: OffsetRequest): Promise<OffsetPage<Row>> => ({
    rows: rowsFor(request, count),
    total: options.sendTotal === false ? undefined : count,
  }))
}

describe("useOffsetList", () => {
  afterEach(cleanup)

  it("shows zero rows and no next page when the total is 0", async () => {
    const load = serverWith(0)
    const { result } = renderHook(() => useOffsetList({ load, limit: 10 }))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.rows).toEqual([])
    expect(result.current.total).toBe(0)
    expect(result.current.pageCount).toBe(0)
    expect(result.current.hasNext).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it("is one page when every row fits in the first page", async () => {
    const load = serverWith(5)
    const { result } = renderHook(() => useOffsetList({ load, limit: 10 }))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.rows).toHaveLength(5)
    expect(result.current.pageCount).toBe(1)
    expect(result.current.page).toBe(1)
    expect(result.current.hasNext).toBe(false)
    expect(result.current.hasPrevious).toBe(false)
  })

  it("pages by total when the server sends one", async () => {
    const load = serverWith(25)
    const { result } = renderHook(() => useOffsetList({ load, limit: 10 }))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.pageCount).toBe(3)
    act(() => result.current.next())
    await waitFor(() => expect(result.current.page).toBe(2))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(load).toHaveBeenLastCalledWith({ limit: 10, offset: 10 })
    act(() => result.current.setPage(99))
    await waitFor(() => expect(result.current.page).toBe(3))
    expect(result.current.hasNext).toBe(false)
  })

  it("uses next and previous only when the total is missing", async () => {
    const load = serverWith(25, { sendTotal: false })
    const { result } = renderHook(() => useOffsetList({ load, limit: 10 }))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.total).toBeNull()
    expect(result.current.pageCount).toBeNull()
    expect(result.current.hasNext).toBe(true)
    act(() => result.current.next())
    await waitFor(() => expect(result.current.offset).toBe(10))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.hasPrevious).toBe(true)
    act(() => result.current.previous())
    await waitFor(() => expect(result.current.offset).toBe(0))
  })
})
