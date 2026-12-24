/** Keeps one canonical link in head at the no-slash URL. Use when an app drops trailing slashes. */
import { useEffect } from "react"
import { useHref, useLocation } from "react-router-dom"

interface CanonicalLinkProps {
  /** Site origin, e.g. "https://example.com". Defaults to window.location.origin. */
  origin?: string
}

/**
 * Pair with DropTrailingSlash: the browser drops the slash, but a static host may still answer 200 for /path/, so
 * crawlers need the canonical tag. Respects a router basename. Renders nothing; does nothing without a document.
 */
export default function CanonicalLink({ origin }: CanonicalLinkProps) {
  const { pathname } = useLocation()
  const path = useHref({ pathname: pathname.replace(/\/+$/, "") || "/" }).replace(/\/+$/, "") || "/"

  useEffect(() => {
    if (typeof document === "undefined") return
    const base = (origin ?? window.location.origin).replace(/\/+$/, "")
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement("link")
      link.rel = "canonical"
      document.head.appendChild(link)
    }
    link.href = base + path
  }, [origin, path])

  return null
}
