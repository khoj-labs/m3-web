/** Labelled, wrapping row for a list page's filter controls. Use when a list page needs filters above its rows. */
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
  children: ReactNode
  className?: string
  /** Accessible name of the filter row. */
  label?: string
}

/** The look of a page's filter row: a labelled, wrapping group. The filters themselves are its children. */
export default function ListPageFilters({ children, className, label = "Filters" }: Props) {
  return (
    <div role="group" aria-label={label} data-slot="list-page-filters" className={cn("flex flex-wrap items-center gap-3", className)}>
      {children}
    </div>
  )
}
