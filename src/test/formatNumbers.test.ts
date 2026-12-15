import { describe, expect, it } from "vitest"
import { formatCompact, formatExact } from "@/boilerplate/utils/format"

describe("formatCompact", () => {
  it("keeps small numbers", () => {
    expect(formatCompact(0)).toBe("0")
    expect(formatCompact(7)).toBe("7")
    expect(formatCompact(999)).toBe("999")
  })
  it("uses lowercase k and uppercase M, B, T", () => {
    expect(formatCompact(1000)).toBe("1k")
    expect(formatCompact(1234)).toBe("1.2k")
    expect(formatCompact(12_345)).toBe("12k")
    expect(formatCompact(1_200_000)).toBe("1.2M")
    expect(formatCompact(3_400_000_000)).toBe("3.4B")
    expect(formatCompact(5.6e12)).toBe("5.6T")
  })
  it("carries rounding into the next unit", () => {
    expect(formatCompact(999.95)).toBe("1k")
    expect(formatCompact(999.4)).toBe("999")
    expect(formatCompact(999_499)).toBe("999k")
    expect(formatCompact(999_500)).toBe("1M")
    expect(formatCompact(999_950_000)).toBe("1B")
    expect(formatCompact(999_950_000_000)).toBe("1T")
  })
  it("handles negatives with a minus sign", () => {
    expect(formatCompact(-1500)).toBe("−1.5k")
    expect(formatCompact(-999_999)).toBe("−1M")
    expect(formatCompact(-0.01)).toBe("0")
    expect(formatCompact(-0)).toBe("0")
  })
  it("handles safe integer limits", () => {
    expect(formatCompact(Number.MAX_SAFE_INTEGER)).toBe("9007T")
    expect(formatCompact(Number.MIN_SAFE_INTEGER)).toBe("−9007T")
  })
  it("handles NaN and Infinity", () => {
    expect(formatCompact(NaN)).toBe("")
    expect(formatCompact(Infinity)).toBe("∞")
    expect(formatCompact(-Infinity)).toBe("−∞")
  })
})

describe("formatExact", () => {
  it("formats with grouping and at most two decimals", () => {
    expect(formatExact(0)).toBe("0")
    expect(formatExact(1234567.891)).toBe("1,234,567.89")
    expect(formatExact(0.5)).toBe("0.5")
    expect(formatExact(999.999)).toBe("1,000")
  })
  it("handles negatives and negative zero", () => {
    expect(formatExact(-1234.5)).toMatch(/^[-−]1,234\.5$/)
    expect(formatExact(-0)).toBe("0")
    expect(formatExact(-0.001)).toBe("0")
  })
  it("handles safe integer limits", () => {
    expect(formatExact(Number.MAX_SAFE_INTEGER)).toBe("9,007,199,254,740,991")
    expect(formatExact(Number.MIN_SAFE_INTEGER)).toMatch(/^[-−]9,007,199,254,740,991$/)
  })
  it("returns an empty string for null, undefined and NaN", () => {
    expect(formatExact(null)).toBe("")
    expect(formatExact(undefined)).toBe("")
    expect(formatExact(NaN)).toBe("")
  })
  it("prints infinities", () => {
    expect(formatExact(Infinity)).toBe("∞")
    expect(formatExact(-Infinity)).toBe("−∞")
  })
})
