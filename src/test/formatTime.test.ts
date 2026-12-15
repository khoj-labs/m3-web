import { describe, expect, it } from "vitest"
import { formatCost, formatDuration } from "@/boilerplate/utils/format"

describe("formatDuration", () => {
  it("formats each unit", () => {
    expect(formatDuration(0)).toBe("0 ms")
    expect(formatDuration(420)).toBe("420 ms")
    expect(formatDuration(3400)).toBe("3.4 s")
    expect(formatDuration(42_000)).toBe("42 s")
    expect(formatDuration(125_000)).toBe("2 min 5 s")
    expect(formatDuration(3_900_000)).toBe("1 h 5 min")
  })
  it("rolls over at unit boundaries", () => {
    expect(formatDuration(999.4)).toBe("999 ms")
    expect(formatDuration(999.5)).toBe("1.0 s")
    expect(formatDuration(9949)).toBe("9.9 s")
    expect(formatDuration(9960)).toBe("10 s")
    expect(formatDuration(59_499)).toBe("59 s")
    expect(formatDuration(59_500)).toBe("1 min 0 s")
    expect(formatDuration(119_600)).toBe("2 min 0 s")
    expect(formatDuration(3_599_600)).toBe("1 h 0 min")
  })
  it("returns an empty string for negative and non-finite input", () => {
    expect(formatDuration(-1)).toBe("")
    expect(formatDuration(NaN)).toBe("")
    expect(formatDuration(Infinity)).toBe("")
  })
})

describe("formatCost", () => {
  it("formats dollars with two decimals", () => {
    expect(formatCost(0)).toBe("$0.00")
    expect(formatCost(1.234)).toBe("$1.23")
    expect(formatCost(1234.5)).toBe("$1234.50")
  })
  it("returns n/a for null and non-finite", () => {
    expect(formatCost(null)).toBe("n/a")
    expect(formatCost(NaN)).toBe("n/a")
    expect(formatCost(Infinity)).toBe("n/a")
  })
  it("handles negatives", () => {
    expect(formatCost(-2.5)).toBe("−$2.50")
    expect(formatCost(-0.001)).toBe("$0.00")
    expect(formatCost(-0)).toBe("$0.00")
  })
})
