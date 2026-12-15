import { describe, expect, it } from "vitest"
import { truncateMiddle } from "@/boilerplate/utils/format"

const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/

describe("truncateMiddle", () => {
  it("returns strings at or under max unchanged", () => {
    expect(truncateMiddle("", 5)).toBe("")
    expect(truncateMiddle("abc", 5)).toBe("abc")
    expect(truncateMiddle("abcde", 5)).toBe("abcde")
  })
  it("keeps both ends of longer strings, max length including the ellipsis", () => {
    expect(truncateMiddle("abcdefghij", 5)).toBe("ab…ij")
    expect(truncateMiddle("abcdefghij", 6)).toBe("abc…ij")
    expect(truncateMiddle("abcdefghij", 7)).toBe("abc…hij")
  })
  it("handles tiny max", () => {
    expect(truncateMiddle("abcdef", 1)).toBe("…")
    expect(truncateMiddle("abcdef", 2)).toBe("a…")
    expect(truncateMiddle("abcdef", 0)).toBe("")
    expect(truncateMiddle("abcdef", -3)).toBe("")
  })
  it("does not split surrogate pairs", () => {
    const s = "😀".repeat(10)
    for (let max = 1; max < 10; max++) {
      const out = truncateMiddle(s, max)
      expect(out).not.toMatch(lone)
      expect(Array.from(out)).toHaveLength(max)
    }
    expect(truncateMiddle(s, 5)).toBe("😀😀…😀😀")
    expect(truncateMiddle("a😀b😀c😀d", 4)).toBe("a😀…d")
  })
  it("keeps emoji sequences and combining marks whole", () => {
    const family = "👨‍👩‍👧"
    expect(truncateMiddle(family.repeat(6), 5)).toBe(`${family}${family}…${family}${family}`)
    expect(truncateMiddle("é".repeat(8), 5)).toBe("éé…éé")
  })
  it("handles non-Latin text", () => {
    expect(truncateMiddle("こんにちは世界のみなさん", 7)).toBe("こんに…なさん")
    expect(truncateMiddle("Привет, мир! Как дела?", 9)).toBe("Прив…ела?")
    expect(truncateMiddle("नमस्ते दुनिया", 20)).toBe("नमस्ते दुनिया")
    expect(truncateMiddle("नमस्ते दुनिया दुनिया", 8)).not.toMatch(lone)
  })
})
