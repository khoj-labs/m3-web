import { useState } from "react"
import OffsetPaginator from "@/boilerplate/common/OffsetPaginator"
import { type OffsetPage, type OffsetRequest, useOffsetList } from "@/boilerplate/utils/useOffsetList"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Typography } from "@/components/ui/typography"
import { Row, Section } from "@/gallery/Section"
import { Field } from "./GalleryField"
import Snippet from "./Snippet"

const ITEMS = Array.from({ length: 47 }, (_, i) => `Item ${i + 1}`)

/** Stand-in for a server: filters, then slices by offset and limit. */
function fakeServer(filter: string, sendTotal: boolean, failLaterPages: boolean) {
  return async ({ limit, offset }: OffsetRequest): Promise<OffsetPage<string>> => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    if (failLaterPages && offset > 0) throw new Error("Server error")
    const matches = ITEMS.filter((_, i) => filter === "all" || (filter === "odd" ? i % 2 === 0 : i % 2 === 1))
    return { rows: matches.slice(offset, offset + limit), total: sendTotal ? matches.length : undefined }
  }
}

function OffsetListDemo({ showState }: { showState: boolean }) {
  const [filter, setFilter] = useState("all")
  const [sendTotal, setSendTotal] = useState(true)
  const [failLaterPages, setFailLaterPages] = useState(false)
  const list = useOffsetList({
    load: fakeServer(filter, sendTotal, failLaterPages),
    limit: 5,
    resetOn: [filter],
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="grid items-end gap-4 sm:grid-cols-[12rem_1fr_1fr]">
        <Field id={`ol-filter-${showState}`} label="Filter (goes back to page 1)">
          <Select value={filter} onValueChange={(v) => setFilter(String(v))}>
            <SelectTrigger id={`ol-filter-${showState}`}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="odd">Odd</SelectItem>
              <SelectItem value="even">Even</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Row label="Server sends a total">
          <Switch checked={sendTotal} onCheckedChange={setSendTotal} />
        </Row>
        <Row label="Fail after page 1">
          <Switch checked={failLaterPages} onCheckedChange={setFailLaterPages} />
        </Row>
      </div>
      {list.loading ? <Typography tone="muted">Loading...</Typography> : null}
      {list.error ? <Typography tone="muted">Could not load page {list.page}. Rows already shown are kept.</Typography> : null}
      <ul className="flex flex-col gap-1">
        {list.rows.map((row) => <li key={row}>{row}</li>)}
      </ul>
      {showState ? (
        <Typography tone="muted">
          {`page ${list.page} · offset ${list.offset} · total ${list.total ?? "unknown"} · loading ${list.loading}`}
        </Typography>
      ) : null}
      <OffsetPaginator list={list} />
    </div>
  )
}

export function UseOffsetListSection() {
  return (
    <Section name="useOffsetList" title="useOffsetList">
      <OffsetListDemo showState />
      <Snippet code={`const list = useOffsetList({
  load: ({ limit, offset }) => api.get("/items", { params: { limit, offset, status } }),
  limit: 20,
  resetOn: [status, sort], // a change goes back to page 1
})
// list: rows, total (null if unknown), page, pageCount, offset, loading, error,
//       hasNext, hasPrevious, next(), previous(), setPage(n), reload()`} />
    </Section>
  )
}

export function OffsetPaginatorSection() {
  return (
    <Section name="OffsetPaginator" title="OffsetPaginator">
      <OffsetListDemo showState={false} />
      <Snippet code={`const list = useOffsetList({ load, limit: 20, resetOn: [status] })

<OffsetPaginator list={list} />
// page numbers from list.total; with no total, Previous and Next only`} />
    </Section>
  )
}
