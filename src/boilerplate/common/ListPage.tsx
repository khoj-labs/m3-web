/** Index page: header, filters, loading, empty and error states, rows. Use when listing a collection (CRUD index). */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { List, ListItem } from "@/components/ui/list"
import { Typography } from "@/components/ui/typography"
import EmptyState from "./EmptyState"
import ListPageFilters from "./ListPageFilters"
import PageHeader from "./PageHeader"
import Spinner from "./Spinner"

type Props<T> = {
  /** True while rows are being fetched. With rows on screen, they show under an overlay. */
  isLoading: boolean
  list: T[] | null | undefined
  title: string
  createLabel?: string
  createLink?: string
  emptyState?: ReactNode
  /** The last load failed. With no rows this replaces the empty state; otherwise it shows under the rows. */
  error?: string | null
  /** Filter controls; ListPage wraps them in ListPageFilters. */
  filters?: ReactNode
  /** Makes each row a link. */
  getHref?: (item: T) => string
  getKey?: (item: T, index: number) => string
  Icon?: LucideIcon
  /** Defaults to String(item). */
  renderItem?: (item: T) => ReactNode
  subtitle?: string
}

/**
 * PageHeader + filters + loading / empty / error / list states. The header and
 * filters render in every state, so the page layout never jumps.
 */
export default function ListPage<T>({
  title, subtitle, Icon, createLink, createLabel, filters, list, isLoading, error, emptyState,
  renderItem = String, getKey = (_, i) => String(i), getHref,
}: Props<T>) {
  const rows = list ?? []

  function renderBody(): ReactNode {
    if (rows.length === 0) {
      if (isLoading) return <Spinner />
      if (error) return <EmptyState title={`Couldn't load ${title.toLowerCase()}`} description={error} Icon={Icon} />
      return emptyState ?? <EmptyState />
    }
    return (
      <div className="relative">
        <List inert={isLoading} aria-busy={isLoading || undefined}>
          {rows.map((item, i) => (
            <ListItem
              key={getKey(item, i)}
              {...(getHref ? { interactive: true, render: <Link to={getHref(item)} /> } : {})}
            >
              {renderItem(item)}
            </ListItem>
          ))}
        </List>
        {isLoading ? <Spinner bgOverlay /> : null}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={title} subtitle={subtitle} Icon={Icon} createLink={createLink} createLabel={createLabel} />
      {filters ? <ListPageFilters label={`${title} filters`}>{filters}</ListPageFilters> : null}
      {renderBody()}
      {rows.length > 0 && error ? <Typography tone="muted" role="alert">{error}</Typography> : null}
    </div>
  )
}
