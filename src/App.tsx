import { lazy, Suspense } from "react"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import CanonicalLink from "@/boilerplate/common/CanonicalLink"
import DropTrailingSlash from "@/boilerplate/common/DropTrailingSlash"
import Spinner from "@/boilerplate/common/Spinner"
import Gallery from "@/gallery/Gallery"
import LandingPage from "@/landing/LandingPage"

const EmbedRoutes = lazy(() => import("@/boilerplate/gallery/EmbedRoutes"))

export default function App() {
  return (
    <BrowserRouter>
      <DropTrailingSlash />
      <CanonicalLink origin="https://m3.khojlabs.com" />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/boilerplate/embed/*" element={<Suspense fallback={<Spinner fullPage />}><EmbedRoutes /></Suspense>} />
        <Route path="/boilerplate" element={<Navigate to="/gallery#page-components" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
