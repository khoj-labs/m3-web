/** Page-number paginator bound to useOffsetList. Use when a list needs page numbers; no total means prev and next. */
import type { MouseEvent } from "react"
import type { OffsetListState } from "@/boilerplate/utils/useOffsetList"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

type Props<T> = {
  list: OffsetListState<T>
}

type Slot = number | "gap"

/** Page numbers to show: the first and last page, the current page and its neighbours, with gaps marked. */
function pageSlots(page: number, pageCount: number): Slot[] {
  const shown = [...new Set([1, pageCount, page - 1, page, page + 1])]
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b)
  const slots: Slot[] = []
  shown.forEach((p, i) => {
    if (i > 0 && p - shown[i - 1] > 1) slots.push("gap")
    slots.push(p)
  })
  return slots
}

/** Props for Previous or Next: a plain link when it can move, dimmed and inert when it cannot. */
function edgeProps(enabled: boolean, go: () => void) {
  return {
    href: "#",
    "aria-disabled": enabled ? undefined : true,
    className: enabled ? undefined : "pointer-events-none opacity-50",
    onClick: (e: MouseEvent) => {
      e.preventDefault()
      if (enabled) go()
    },
  }
}

export default function OffsetPaginator<T>({ list }: Props<T>) {
  const { hasNext, hasPrevious, next, page, pageCount, previous, setPage, total } = list
  if (total === null ? !hasPrevious && !hasNext : (pageCount ?? 0) <= 1) return null
  const slots = total === null ? [] : pageSlots(page, pageCount ?? 1)

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious {...edgeProps(hasPrevious, previous)} />
        </PaginationItem>
        {slots.map((slot, i) =>
          slot === "gap" ? (
            <PaginationItem key={`gap-${i}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={slot}>
              <PaginationLink
                href="#"
                isActive={slot === page}
                aria-label={`Go to page ${slot}`}
                onClick={(e: MouseEvent) => {
                  e.preventDefault()
                  setPage(slot)
                }}
              >
                {slot}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationNext {...edgeProps(hasNext, next)} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
