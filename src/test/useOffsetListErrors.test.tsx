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

describe("useOffsetList errors and resets", () => {
  afterEach(cleanup)

  it("reports an error on the first page with no rows", async () => {
    const failure = new Error("down")
    const load = vi.fn(async () => Promise.reject(failure))
    const { result } = renderHook(() => useOffsetList({ load, limit: 10 }))
    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(result.current.loading).toBe(false)
    expect(result.current.rows).toEqual([])
    expect(result.current.page).toBe(1)
  })

  it("keeps the rows already shown when a later page fails", async () => {
    const failure = new Error("timeout")
    const load = vi.fn(async (request: OffsetRequest): Promise<OffsetPage<Row>> => {
      if (request.offset > 0) throw failure
      return { rows: rowsFor(request, 25), total: 25 }
    })
    const { result } = renderHook(() => useOffsetList({ load, limit: 10 }))
    await waitFor(() => expect(result.current.rows).toHaveLength(10))
    act(() => result.current.next())
    await waitFor(() => expect(result.current.error).toBe(failure))
    expect(result.current.page).toBe(2)
    expect(result.current.rows.map((r) => r.id)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(result.current.loading).toBe(false)
  })

  it("goes back to page 1 when a filter changes", async () => {
    const load = serverWith(50)
    const { result, rerender } = renderHook(
      ({ filter }: { filter: string }) => useOffsetList({ load, limit: 10, resetOn: [filter] }),
      { initialProps: { filter: "all" } },
    )
    await waitFor(() => expect(result.current.loading).toBe(false))
    act(() => result.current.setPage(3))
    await waitFor(() => expect(result.current.page).toBe(3))
    await waitFor(() => expect(result.current.loading).toBe(false))

    rerender({ filter: "open" })
    await waitFor(() => expect(result.current.page).toBe(1))
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(load).toHaveBeenLastCalledWith({ limit: 10, offset: 0 })
  })

  it("does not reset when the scope values are unchanged", async () => {
    const load = serverWith(50)
    const { result, rerender } = renderHook(
      ({ sort }: { sort: string }) => useOffsetList({ load, limit: 10, resetOn: [sort] }),
      { initialProps: { sort: "name" } },
    )
    await waitFor(() => expect(result.current.loading).toBe(false))
    act(() => result.current.next())
    await waitFor(() => expect(result.current.page).toBe(2))
    rerender({ sort: "name" })
    expect(result.current.page).toBe(2)
  })
})
