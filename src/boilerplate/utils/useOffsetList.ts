/** Offset and limit list state (page, rows, total, loading, error). Use when a server list is paged by offset. */
import { useEffect, useRef, useState } from "react"

export type OffsetRequest = {
  limit: number
  offset: number
}

export type OffsetPage<T> = {
  rows: T[]
  /** Omit or send null when the server has no total. Paging then goes by next and previous only. */
  total?: number | null
}

export type UseOffsetListOptions<T> = {
  /** Fetches one page. Must reject on failure. */
  load: (request: OffsetRequest) => Promise<OffsetPage<T>>
  /** Rows per page. Defaults to 20. */
  limit?: number
  /** Filter and sort values. A change to any of them goes back to page 1. Use primitives (compared with Object.is). */
  resetOn?: readonly unknown[]
}

export type OffsetListState<T> = {
  error: unknown
  hasNext: boolean
  hasPrevious: boolean
  limit: number
  loading: boolean
  next: () => void
  offset: number
  /** 1-based. */
  page: number
  /** Null when the total is unknown. */
  pageCount: number | null
  previous: () => void
  reload: () => void
  /** Rows of the last page that loaded. Kept when a later page fails. */
  rows: T[]
  setPage: (page: number) => void
  /** Null when the server sends no total. */
  total: number | null
}

type Cursor = { offset: number; scope: readonly unknown[]; version: number }

function sameScope(a: readonly unknown[], b: readonly unknown[]) {
  return a.length === b.length && a.every((value, i) => Object.is(value, b[i]))
}

export function useOffsetList<T>({ load, limit = 20, resetOn = [] }: UseOffsetListOptions<T>): OffsetListState<T> {
  const [cursor, setCursor] = useState<Cursor>({ offset: 0, scope: resetOn, version: 0 })
  const [data, setData] = useState<{ rows: T[]; total: number | null }>({ rows: [], total: null })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const loadRef = useRef(load)
  const requestRef = useRef(0)
  loadRef.current = load

  // A filter or sort change: go back to page 1 and drop the rows of the old scope. Done during render so the
  // first fetch of the new scope already uses offset 0.
  let current = cursor
  if (!sameScope(cursor.scope, resetOn)) {
    current = { offset: 0, scope: resetOn, version: cursor.version + 1 }
    setCursor(current)
    setData({ rows: [], total: null })
  }
  const { offset } = current

  useEffect(() => {
    const id = ++requestRef.current
    setLoading(true)
    loadRef.current({ limit, offset }).then(
      (page) => {
        if (id !== requestRef.current) return
        setData({ rows: page.rows, total: page.total ?? null })
        setError(null)
        setLoading(false)
      },
      (failure: unknown) => {
        if (id !== requestRef.current) return
        setError(failure)
        setLoading(false)
      },
    )
    return () => {
      requestRef.current++
    }
  }, [limit, offset, current.version])

  const { total } = data
  const pageCount = total === null ? null : Math.ceil(total / limit)
  const hasNext = total === null ? data.rows.length === limit : offset + limit < total

  const setPage = (page: number) => {
    const last = pageCount ?? Number.POSITIVE_INFINITY
    const clamped = Math.min(Math.max(1, page), Math.max(1, last))
    setCursor((c) => ({ ...c, offset: (clamped - 1) * limit }))
  }

  return {
    error,
    hasNext,
    hasPrevious: offset > 0,
    limit,
    loading,
    next: () => { if (hasNext) setPage(Math.floor(offset / limit) + 2) },
    offset,
    page: Math.floor(offset / limit) + 1,
    pageCount,
    previous: () => { if (offset > 0) setPage(Math.floor(offset / limit)) },
    reload: () => setCursor((c) => ({ ...c, version: c.version + 1 })),
    rows: data.rows,
    setPage,
    total,
  }
}
