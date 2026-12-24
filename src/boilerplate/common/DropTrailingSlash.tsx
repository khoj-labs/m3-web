/** Redirects /path/ to /path, keeping search and hash. Use when an app should have no trailing-slash URLs. */
import { useEffect } from "react"
import { Navigate, useLocation } from "react-router-dom"

/**
 * Strips every trailing slash. Router locations are relative to the basename, so "/app/x/" is handled by a replace
 * navigation. The basename root ("/app/" reads as "/" to the router) is fixed on the real URL with replaceState.
 * A no-basename root ("/") is left alone.
 */
export default function DropTrailingSlash() {
  const { pathname, search, hash } = useLocation()
  const stripped = pathname.replace(/\/+$/, "")
  const isRoot = !stripped

  useEffect(() => {
    if (!isRoot || typeof window === "undefined") return
    const real = window.location.pathname
    const fixed = real.replace(/\/+$/, "")
    if (real.length > 1 && fixed !== real) {
      window.history.replaceState(window.history.state, "", fixed + window.location.search + window.location.hash)
    }
  }, [isRoot, pathname, search, hash])

  if (isRoot || stripped === pathname) return null
  return <Navigate to={{ pathname: stripped, search, hash }} replace />
}
