import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import Spinner from "@/boilerplate/common/Spinner"

describe("Spinner", () => {
  afterEach(cleanup)

  it("renders an inline status by default", () => {
    render(<Spinner />)
    const el = screen.getByRole("status", { name: "Loading" })
    expect(el.className).toContain("w-full")
    expect(el.hasAttribute("data-overlay")).toBe(false)
  })

  it("fullPage positions it fixed", () => {
    render(<Spinner fullPage />)
    expect(screen.getByRole("status").className).toContain("fixed")
  })

  it("bgOverlay covers the positioned parent and marks itself", () => {
    render(<Spinner bgOverlay className="extra" />)
    const el = screen.getByRole("status")
    expect(el.hasAttribute("data-overlay")).toBe(true)
    expect(el.className).toContain("absolute")
    expect(el.className).toContain("inset-0")
    expect(el.className).toContain("extra")
    expect(el.querySelector("svg")).toBeTruthy()
  })
})
