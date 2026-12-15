/** Index page: header, filters, loading, empty and error states, rows. Use when listing a collection (CRUD index). */
import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { List, ListItem, ListItemText, ListItemTrailing } from "@/components/ui/list"
import { Skeleton } from "@/components/ui/skeleton"
import { Typography } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import EmptyState from "./EmptyState"
import ListPageFilters from "./ListPageFilters"
import PageHeader from "./PageHeader"

type Props<T> = {
  /** True while rows are being fetched. With rows on screen, they stay visible, marked busy and dimmed. */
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

type BodyProps<T> = Pick<Props<T>, "title" | "Icon" | "isLoading" | "error" | "emptyState" | "renderItem" | "getKey" | "getHref"> & {
  rows: T[]
}

/** Shared by loaded and skeleton rows, so a row layout change updates both. min-h-15 = 60px floor. */
const ROW_CLASS = "min-h-15"

/**
 * Placeholder rows built from the same ListItem, ListItemText and ListItemTrailing as real rows (same padding,
 * min-height and layout). Pass `trailing` when your rows end with a badge, button or similar.
 */
function ListPageSkeleton({ rows = 5, trailing = false }: {
  rows?: number
  /** Adds a trailing placeholder (a pill) mirroring the row's trailing slot. Default false. */
  trailing?: boolean
}) {
  return (
    <List role="status" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <ListItem key={i} interactive={false} className={ROW_CLASS}>
          <ListItemText
            primary={<Skeleton className="my-1 h-4 w-1/3" />}
            secondary={<Skeleton className="my-[3px] h-3.5 w-1/2" />}
          />
          {trailing ? <ListItemTrailing><Skeleton className="h-6 w-14 rounded-full" /></ListItemTrailing> : null}
        </ListItem>
      ))}
    </List>
  )
}

/** The state-dependent part of the page: skeleton rows, error or empty state, or the rows. */
function getBody<T>({
  rows, title, Icon, isLoading, error, emptyState, renderItem, getKey, getHref,
}: BodyProps<T>): ReactNode {
  if (rows.length === 0) {
    if (isLoading) return <ListPageSkeleton />
    if (error) return <EmptyState title={`Couldn't load ${title.toLowerCase()}`} description={error} Icon={Icon} />
    return emptyState ?? <EmptyState />
  }
  return (
    <List aria-busy={isLoading || undefined} className={cn("transition-opacity", isLoading && "opacity-60")}>
      {rows.map((item, i) => (
        <ListItem
          key={getKey?.(item, i) ?? String(i)}
          className={ROW_CLASS}
          {...(getHref ? { interactive: true, render: <Link to={getHref(item)} /> } : {})}
        >
          {renderItem ? renderItem(item) : String(item)}
        </ListItem>
      ))}
    </List>
  )
}

/**
 * PageHeader + filters + loading / empty / error / list states. The header and
 * filters render in every state, so the page layout never jumps.
 */
function ListPage<T>({
  title, subtitle, Icon, createLink, createLabel, filters, list, isLoading, error, emptyState,
  renderItem, getKey, getHref,
}: Props<T>) {
  const rows = list ?? []

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={title} subtitle={subtitle} Icon={Icon} createLink={createLink} createLabel={createLabel} />
      {filters ? <ListPageFilters label={`${title} filters`}>{filters}</ListPageFilters> : null}
      {getBody({ rows, title, Icon, isLoading, error, emptyState, renderItem, getKey, getHref })}
      {rows.length > 0 && error ? <Typography tone="muted" role="alert">{error}</Typography> : null}
    </div>
  )
}

ListPage.Skeleton = ListPageSkeleton

export default ListPage
