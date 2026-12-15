import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import TruncatedText from "@/boilerplate/common/TruncatedText"
import { stubMedia, stubSize } from "./mediaStubs"

const TEXT = "A very long conversation title that does not fit"

describe("TruncatedText", () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it("is not focusable and has no tooltip when the text fits", () => {
    stubMedia(false)
    stubSize(100, 100)
    render(<TruncatedText>{TEXT}</TruncatedText>)
    const el = screen.getByText(TEXT)
    expect(el.hasAttribute("tabindex")).toBe(false)
    fireEvent.focus(el)
    expect(document.querySelector("[data-slot=tooltip-content]")).toBeNull()
  })

  it("marks itself truncated, becomes focusable and shows the tooltip on focus", async () => {
    stubMedia(false)
    stubSize(300, 100)
    render(<TruncatedText>{TEXT}</TruncatedText>)
    const el = screen.getByText(TEXT)
    expect(el.getAttribute("tabindex")).toBe("0")
    expect(el.hasAttribute("data-truncated")).toBe(true)
    el.focus()
    await waitFor(() => expect(document.querySelector("[data-slot=tooltip-content]")!.textContent).toBe(TEXT))
  })

  it("clamps to the given number of lines", () => {
    stubMedia(false)
    stubSize(100, 100)
    render(<TruncatedText lines={3}>{TEXT}</TruncatedText>)
    const el = screen.getByText(TEXT)
    expect(el.className).toContain("line-clamp")
    expect(el.style.getPropertyValue("--tt-lines")).toBe("3")
  })

  it("opens a popover on tap with no hover, and closes on a second tap and on Escape", async () => {
    stubMedia(true)
    stubSize(300, 100)
    render(<TruncatedText>{TEXT}</TruncatedText>)
    const el = screen.getByText(TEXT)
    fireEvent.click(el)
    await waitFor(() => expect(screen.getByRole("dialog").textContent).toBe(TEXT))
    fireEvent.click(el)
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    fireEvent.click(el)
    await waitFor(() => expect(screen.getByRole("dialog")).toBeTruthy())
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" })
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
  })

  it("keeps only one popover open at a time", async () => {
    stubMedia(true)
    stubSize(300, 100)
    render(<><TruncatedText>first long text</TruncatedText><TruncatedText>second long text</TruncatedText></>)
    fireEvent.click(screen.getByText("first long text"))
    await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1))
    fireEvent.click(screen.getByText("second long text"))
    await waitFor(() => {
      const dialogs = screen.getAllByRole("dialog")
      expect(dialogs).toHaveLength(1)
      expect(dialogs[0].textContent).toBe("second long text")
    })
  })
})
