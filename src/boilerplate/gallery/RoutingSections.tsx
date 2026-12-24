import PageNotFound from "@/boilerplate/pages/PageNotFound"
import { Typography } from "@/components/ui/typography"
import { Section } from "@/gallery/Section"
import Snippet from "./Snippet"

export function PrivateRouteSection() {
  return (
    <Section name="PrivateRoute" title="PrivateRoute">
      <Typography tone="muted">Auth state is yours; PrivateRoute only needs isAuthenticated, isLoading and redirectTo. Flip the switches inside the preview (it runs in its own router).</Typography>
      <iframe title="PrivateRoute demo" src="/boilerplate/embed/privateroute/secret" loading="lazy" className="h-64 w-full rounded-xl border border-border" />
      <Snippet code={`<Route element={<PrivateRoute isAuthenticated={!!user} isLoading={isLoading} redirectTo="/login" />}>
  <Route path="/account" element={<Account />} />
</Route>`} />
    </Section>
  )
}

export function PageNotFoundSection() {
  return (
    <Section name="PageNotFound" title="PageNotFound">
      <PageNotFound homeHref="#PageNotFound" />
      <Snippet code={`<Route path="*" element={<PageNotFound homeHref="/" />} />`} />
    </Section>
  )
}

export function CanonicalLinkSection() {
  return (
    <Section name="CanonicalLink" title="CanonicalLink">
      <Typography tone="muted">Keeps one link rel="canonical" in head, set to the current path without trailing slash, search or hash (root stays "/"), and updates it on route change. It respects a router basename and renders nothing. Pass origin for the production site; it defaults to window.location.origin. Pair it with DropTrailingSlash, since a static host may still answer 200 for /path/.</Typography>
      <Snippet code={`<BrowserRouter>
  <DropTrailingSlash />
  <CanonicalLink origin="https://example.com" />
  <Routes>...</Routes>
</BrowserRouter>`} />
    </Section>
  )
}

export function DropTrailingSlashSection() {
  return (
    <Section name="DropTrailingSlash" title="DropTrailingSlash">
      <Typography tone="muted">Redirects /gallery/ to /gallery, keeping search and hash. It replaces the history entry, collapses repeated slashes, leaves a no-basename root alone and also fixes /app/ to /app under a router basename. It renders nothing.</Typography>
      <Snippet code={`<BrowserRouter basename="/app">
  <DropTrailingSlash />
  <Routes>...</Routes>
</BrowserRouter>`} />
    </Section>
  )
}
