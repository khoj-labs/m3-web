/** Pure formatters for numbers, durations, cost and ids. Use when a screen shows a count, time, price or long id. */

const MINUS = "−"
const COMPACT_UNITS = ["", "k", "M", "B", "T"] as const

const roundTo = (value: number, digits: number) => {
  const f = 10 ** digits
  return Math.round(value * f) / f
}

/** Use when a cell has little room for a count: 12345 -> "12k", 1.2e6 -> "1.2M". Pair with formatExact. */
export function formatCompact(n: number): string {
  if (Number.isNaN(n)) return ""
  if (n === Infinity) return "∞"
  if (n === -Infinity) return `${MINUS}∞`
  const abs = Math.abs(n)
  let tier = 0
  let rounded = abs
  for (; tier < COMPACT_UNITS.length; tier++) {
    const value = abs / 1000 ** tier
    rounded = roundTo(value, value < 10 ? 1 : 0)
    // 999.95k rounds to 1000k; carry into the next unit so it prints "1M".
    if (rounded < 1000 || tier === COMPACT_UNITS.length - 1) break
  }
  if (rounded === 0) return "0"
  return `${n < 0 ? MINUS : ""}${rounded}${COMPACT_UNITS[tier]}`
}

let exactFormat: Intl.NumberFormat | undefined

/** Use when showing a full number, as in a tooltip. "" for null, undefined and NaN; caller picks the empty state. */
export function formatExact(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return ""
  if (n === Infinity) return "∞"
  if (n === -Infinity) return `${MINUS}∞`
  exactFormat ??= new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
  // Intl prints "-0" for -0 and for tiny negatives that round to zero.
  return exactFormat.format(n).replace(/^[-−]0$/, "0")
}

/** Use when showing how long something took, from ms: 3400 -> "3.4 s", 125000 -> "2 min 5 s". "" if invalid. */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return ""
  if (ms < 999.5) return `${Math.round(ms)} ms`
  const s = ms / 1000
  if (s < 9.95) return `${s.toFixed(1)} s`
  const total = Math.round(s)
  if (total < 60) return `${total} s`
  const m = Math.floor(total / 60)
  if (m < 60) return `${m} min ${total % 60} s`
  return `${Math.floor(m / 60)} h ${m % 60} min`
}

/** Use when showing a money amount in US dollars; null means unknown and prints "n/a". */
export function formatCost(usd: number | null): string {
  if (usd === null || !Number.isFinite(usd)) return "n/a"
  const fixed = Math.abs(usd).toFixed(2)
  return `${usd < 0 && fixed !== "0.00" ? MINUS : ""}$${fixed}`
}

let segmenter: Intl.Segmenter | undefined

const graphemes = (s: string): string[] => {
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" })
  return Array.from(segmenter.segment(s), (x) => x.segment)
}

/** Use when an id or path may not fit: keeps both ends, "…" between. Never splits an emoji; max includes "…". */
export function truncateMiddle(s: string, max: number): string {
  const chars = graphemes(s)
  if (chars.length <= max) return s
  if (max < 1) return ""
  const keep = Math.floor(max) - 1
  const head = Math.ceil(keep / 2)
  const tail = keep - head
  return `${chars.slice(0, head).join("")}…${chars.slice(chars.length - tail).join("")}`
}
