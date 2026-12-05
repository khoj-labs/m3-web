import { useState } from "react"
import { MemoryRouter } from "react-router-dom"
import ListPage from "@/boilerplate/common/ListPage"
import ListPageFilters from "@/boilerplate/common/ListPageFilters"
import { Button } from "@/components/ui/button"
import { ListItemText } from "@/components/ui/list"
import { Row, Section } from "@/gallery/Section"
import Snippet from "./Snippet"

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const names = Array.from({ length: 30 }, (_, i) => `Connection ${i + 1}`)

export function ListPageFiltersSection() {
  return (
    <Section name="ListPageFilters" title="ListPageFilters">
      <Row label="A labelled, wrapping group for filter controls">
        <ListPageFilters label="Connection filters">
          <Button variant="outline" size="sm">All</Button>
          <Button variant="outline" size="sm">Active</Button>
          <Button variant="outline" size="sm">Archived</Button>
        </ListPageFilters>
      </Row>
      <Snippet code={`<ListPageFilters label="Connection filters">
  <Button variant="outline">All</Button>
  <Button variant="outline">Active</Button>
</ListPageFilters>
// or pass the controls as <ListPage filters={...} />; ListPage wraps them for you`} />
    </Section>
  )
}

/** Demo of the optional ListPage props: filters, row links, reload overlay, error, infinite scroll. */
export function ListPageExtrasSection() {
  const [count, setCount] = useState(8)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function reload(fail = false) {
    setLoading(true)
    await sleep(1000)
    setError(fail ? "The server did not answer." : null)
    setLoading(false)
  }

  async function loadMore() {
    setLoading(true)
    await sleep(600)
    setCount((n) => Math.min(n + 8, names.length))
    setLoading(false)
  }

  return (
    <Section name="ListPageExtras" title="ListPage: filters, links, errors, infinite scroll">
      <Row label="Reload keeps the rows under an overlay; the error shows under the rows">
        <Button onClick={() => reload()}>Reload</Button>
        <Button variant="destructive" onClick={() => reload(true)}>Reload with error</Button>
      </Row>
      <MemoryRouter>
        <div className="max-h-96 overflow-auto rounded-xl border border-border p-4">
          <ListPage
            title="Connections"
            subtitle="Rows link to their detail page"
            createLabel="Add connection"
            createLink="#ListPageExtras"
            filters={<Button variant="outline" size="sm">Active only</Button>}
            list={names.slice(0, count)}
            isLoading={loading}
            error={error}
            getHref={(name) => `/connections/${name}`}
            renderItem={(name) => <ListItemText primary={name} />}
            hasMore={count < names.length}
            onLoadMore={loadMore}
          />
        </div>
      </MemoryRouter>
      <Snippet code={`<ListPage
  title="Connections"
  subtitle="Rows link to their detail page"
  createLabel="Add connection"
  filters={<StatusFilter />}      // wrapped in ListPageFilters
  error={error}                   // replaces the empty state, or shows under the rows
  getHref={(c) => \`/connections/\${c.id}\`}
  hasMore={hasMore}               // infinite scroll: onLoadMore fires near the end
  onLoadMore={loadMore}
  list={rows}
  isLoading={isLoading}           // with rows on screen: they stay, under an overlay
  renderItem={(c) => <ListItemText primary={c.name} />}
/>`} />
    </Section>
  )
}
