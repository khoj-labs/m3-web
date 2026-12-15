import { cleanup, render, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import CompactNumber from "@/boilerplate/common/CompactNumber"
import { formatExact } from "@/boilerplate/utils/format"
import { stubMedia } from "./mediaStubs"

describe("CompactNumber", () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("shows the compact form with tabular figures and the exact value for screen readers", () => {
    stubMedia(false)
    const { container } = render(<CompactNumber value={1_234_567} />)
    const root = container.querySelector("[data-slot=compact-number]")!
    expect(root.className).toContain("tabular-nums")
    expect(root.querySelector("[aria-hidden=true]")!.textContent).toBe("1.2M")
    expect(root.querySelector(".sr-only")!.textContent).toBe(formatExact(1_234_567))
  })

  it("is not focusable when compact and exact forms are the same", () => {
    stubMedia(false)
    const { container } = render(<CompactNumber value={42} />)
    expect(container.querySelector("[data-slot=compact-number]")!.hasAttribute("tabindex")).toBe(false)
  })

  it("shows the exact value in a tooltip on focus", async () => {
    stubMedia(false)
    const { container } = render(<CompactNumber value={12_345} />)
    const el = container.querySelector<HTMLElement>("[data-slot=compact-number]")!
    el.focus()
    await waitFor(() => expect(document.querySelector("[data-slot=tooltip-content]")!.textContent).toBe(formatExact(12_345)))
  })

  it("handles 0 and 1e15", () => {
    stubMedia(false)
    const { container } = render(<><CompactNumber value={0} /><CompactNumber value={1e15} /></>)
    const shown = [...container.querySelectorAll("[aria-hidden=true]")].map((e) => e.textContent)
    expect(shown).toEqual(["0", "1000T"])
  })
})
