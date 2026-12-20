/** Redirects /path/ to /path, keeping search and hash. Use when an app should have no trailing-slash URLs. */
import { Navigate, useLocation } from "react-router-dom"

/** Strips every trailing slash. The root ("/") is left alone. Location is already relative to the router basename. */
export default function DropTrailingSlash() {
  const { pathname, search, hash } = useLocation()
  const stripped = pathname.replace(/\/+$/, "")
  if (!stripped || stripped === pathname) return null
  return <Navigate to={{ pathname: stripped, search, hash }} replace />
}
