import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import CompactNumber from "@/boilerplate/common/CompactNumber"
import PageHeader from "@/boilerplate/common/PageHeader"
import TruncatedText from "@/boilerplate/common/TruncatedText"
import { stubMedia, stubSize } from "./mediaStubs"

const UNBROKEN = "A".repeat(500)

describe("overflow fixes", () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("CompactNumber root is positioned so its sr-only span stays inside overflow wrappers", () => {
    stubMedia(false)
    const { container } = render(<CompactNumber value={1_234_567} />)
    const root = container.querySelector("[data-slot=compact-number]")!
    expect(root.classList.contains("relative")).toBe(true)
    expect(root.querySelector(".sr-only")).not.toBeNull()
  })

  it("PageHeader h1 can shrink, breaks long words and clamps to two lines", () => {
    stubMedia(false)
    const { container } = render(<PageHeader title={UNBROKEN} />)
    const h1 = container.querySelector("h1")!
    expect(h1.classList.contains("min-w-0")).toBe(true)
    expect(h1.classList.contains("wrap-anywhere")).toBe(true)
    const text = h1.querySelector("[data-slot=truncated-text]")!
    expect(text.textContent).toBe(UNBROKEN)
    expect(text.className).toContain("line-clamp-(--tt-lines)")
    expect((text as HTMLElement).style.getPropertyValue("--tt-lines")).toBe("2")
  })

  it("TruncatedText tooltip content wraps an unbroken word", async () => {
    stubMedia(false)
    stubSize(500, 100)
    const { container } = render(<TruncatedText>{UNBROKEN}</TruncatedText>)
    const el = container.querySelector("[data-slot=truncated-text]") as HTMLElement
    fireEvent.focus(el)
    await waitFor(() => expect(document.querySelector("[data-slot=tooltip-content]")).not.toBeNull())
    const tip = document.querySelector("[data-slot=tooltip-content]")!
    expect(tip.classList.contains("wrap-anywhere")).toBe(true)
    expect(tip.classList.contains("break-words")).toBe(false)
  })
})
