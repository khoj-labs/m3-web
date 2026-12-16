import { CableIcon, InboxIcon } from "lucide-react"
import { useState } from "react"
import { useAppAlerts } from "@/boilerplate/common/AppAlerts"
import EmptyState from "@/boilerplate/common/EmptyState"
import ListPage from "@/boilerplate/common/ListPage"
import { isApiError } from "@/boilerplate/utils/errorCodes"
import http from "@/boilerplate/utils/http"
import { Button } from "@/components/ui/button"
import { ListItemText } from "@/components/ui/list"
import { Row, Section } from "@/gallery/Section"
import { UNREACHABLE_BASE_URL } from "./HttpSection"
import Snippet from "./Snippet"

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type Connection = { name: string; type: string }

export function ListPageSection() {
  const { addAlert } = useAppAlerts()
  const [list, setList] = useState<Connection[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function load(url: string, reset = true) {
    setIsLoading(true)
    if (reset) setList(null)
    try {
      await sleep(1200) // so the loading state is visible; the request itself is instant
      setList(await http.get<Connection[]>(url))
    }
    catch (error) {
      addAlert({ message: isApiError(error) ? `${error.message} (${error.code})` : String(error), type: "error" })
    }
    finally { setIsLoading(false) }
  }

  return (
    <Section name="ListPage" title="ListPage">
      <Row label="Each button fetches through the http client (skeleton rows are the isLoading state)">
        <Button onClick={() => load("/demo/connections.json")}>Fetch connections</Button>
        <Button variant="secondary" onClick={() => load("/demo/empty.json")}>Fetch empty list</Button>
        <Button variant="outline" onClick={() => load("/demo/connections.json", false)} disabled={list === null}>Reload (keeps rows)</Button>
        <Button variant="destructive" onClick={() => load(`${UNREACHABLE_BASE_URL}/connections`)}>Simulate failure</Button>
      </Row>
      <div className="rounded-xl border border-border p-4">
        <ListPage
          title="Connections"
          Icon={CableIcon}
          createLink="#ListPage"
          list={list}
          isLoading={isLoading}
          getKey={(c) => c.name}
          renderItem={(c) => <ListItemText primary={c.name} secondary={c.type} />}
          emptyState={list === null ? <EmptyState title="Nothing fetched yet" description="Use a button above." /> : undefined}
        />
      </div>
      <Row label="ListPage.Skeleton, the first-load state on its own; with and without trailing">
        <div className="w-full max-w-md"><ListPage.Skeleton rows={3} /></div>
        <div className="w-full max-w-md"><ListPage.Skeleton rows={3} trailing /></div>
      </Row>
      <Snippet code={`<ListPage
  title="Connections"
  Icon={Cable}
  createLink="/connections/new"
  list={connections}          // null/[] shows the empty state
  isLoading={isLoading}       // first load: skeleton rows; reload: rows stay, marked busy
  getKey={(c) => c.name}
  renderItem={(c) => <ListItemText primary={c.name} secondary={c.type} />}
/>

// Rows with a trailing badge: <ListPage.Skeleton trailing />`} />
    </Section>
  )
}

export function EmptyStateSection() {
  return (
    <Section name="EmptyState" title="EmptyState">
      <Row label="Default / with description and action / custom icon" className="items-start gap-8">
        <EmptyState />
        <EmptyState title="No messages" description="When someone writes to you, it shows up here." action={<Button>Compose</Button>} />
        <EmptyState title="Inbox zero" Icon={InboxIcon} />
      </Row>
      <Snippet code={`<EmptyState
  title="No messages"
  description="When someone writes to you, it shows up here."
  action={<Button>Compose</Button>}
/>`} />
    </Section>
  )
}
