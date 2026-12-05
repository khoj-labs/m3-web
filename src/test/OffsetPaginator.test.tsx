import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import OffsetPaginator from "@/boilerplate/common/OffsetPaginator"
import { type OffsetPage, type OffsetRequest, useOffsetList } from "@/boilerplate/utils/useOffsetList"

function Harness({ load, total }: { load: (r: OffsetRequest) => Promise<OffsetPage<number>>; total: number }) {
  const list = useOffsetList({ load, limit: 10 })
  return (
    <>
      <p>page {list.page}</p>
      {list.loading ? null : <OffsetPaginator list={list} />}
      <span>{total}</span>
    </>
  )
}

function renderWith(total: number | undefined) {
  const load = vi.fn(async (request: OffsetRequest): Promise<OffsetPage<number>> => ({
    // A full page when the total is missing, so Next stays enabled.
    rows: Array.from({ length: total === undefined ? 10 : 1 }, (_, i) => request.offset + i),
    total,
  }))
  const view = render(<Harness load={load} total={total ?? 0} />)
  return { load, view }
}

describe("OffsetPaginator", () => {
  afterEach(cleanup)

  it("renders nothing for zero rows", async () => {
    const { view } = renderWith(0)
    await waitFor(() => expect(view.container.textContent).toContain("page 1"))
    await waitFor(() => expect(view.container.querySelector("[data-slot=pagination]")).toBeNull())
  })

  it("renders nothing for one page", async () => {
    const { view } = renderWith(7)
    await waitFor(() => expect(view.container.textContent).toContain("page 1"))
    await waitFor(() => expect(view.container.querySelector("[data-slot=pagination]")).toBeNull())
  })

  it("shows page numbers from the total", async () => {
    renderWith(50)
    expect(await screen.findByLabelText("Go to page 5")).toBeTruthy()
    expect(screen.getByLabelText("Go to page 1").getAttribute("aria-current")).toBe("page")
    expect(screen.getByText("More pages")).toBeTruthy()
  })

  it("shows previous and next only when the total is missing", async () => {
    renderWith(undefined)
    expect(await screen.findByLabelText("Go to next page")).toBeTruthy()
    expect(screen.queryByLabelText(/Go to page \d+/)).toBeNull()
    expect(screen.getByLabelText("Go to previous page").getAttribute("aria-disabled")).toBe("true")
    expect(screen.getByLabelText("Go to next page").getAttribute("aria-disabled")).toBeNull()
  })

  it("moves to the next page when Next is clicked", async () => {
    const { load } = renderWith(50)
    fireEvent.click(await screen.findByLabelText("Go to next page"))
    await waitFor(() => expect(load).toHaveBeenLastCalledWith({ limit: 10, offset: 10 }))
    expect(await screen.findByText("page 2")).toBeTruthy()
  })
})
