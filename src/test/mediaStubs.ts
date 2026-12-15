import { vi } from "vitest"

/** Stubs matchMedia: `(hover: none)` matches when `noHover`. */
export function stubMedia(noHover: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    addEventListener: () => {}, matches: noHover && query.includes("hover: none"), removeEventListener: () => {},
  }))
}

/** jsdom has no layout: make elements report this size so overflow can be tested. */
export function stubSize(scroll: number, client: number) {
  for (const p of ["scrollWidth", "scrollHeight"]) {
    Object.defineProperty(HTMLElement.prototype, p, { configurable: true, get: () => scroll })
  }
  for (const p of ["clientWidth", "clientHeight"]) {
    Object.defineProperty(HTMLElement.prototype, p, { configurable: true, get: () => client })
  }
}
