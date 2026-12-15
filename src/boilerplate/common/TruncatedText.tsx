/** Text clamped to N lines with an ellipsis. Use when a name, path or sentence may not fit; full text shows if cut. */
import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

const NO_HOVER = "(hover: none)"
// jsdom and old webviews have no matchMedia: treat as a device with hover.
const hasMedia = () => typeof window.matchMedia === "function"
const subscribe = (cb: () => void) => {
  if (!hasMedia()) return () => {}
  const mq = window.matchMedia(NO_HOVER)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}
const getNoHover = () => hasMedia() && window.matchMedia(NO_HOVER).matches
const useNoHover = () => useSyncExternalStore(subscribe, getNoHover, () => false)

// Only one tap popover is open at a time: opening one closes the previous.
let closePrevious: (() => void) | undefined
const tipClass = "w-fit max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs text-background ring-0 wrap-anywhere"

type RevealProps = { active: boolean; children: React.ReactNode; content: React.ReactNode }

/** Shows `content` on hover and focus (tooltip), or on tap where there is no hover (popover). Inactive: plain span. */
export function RevealOnDemand({ active, children, className, content, ref, ...rest }: RevealProps & React.ComponentProps<"span">) {
  const noHover = useNoHover()
  const [open, setOpen] = useState(false)
  const trigger = <span ref={ref} tabIndex={active ? 0 : undefined} className={cn("outline-none focus-visible:ring-2 focus-visible:ring-ring", className)} {...rest} />
  if (noHover) {
    return (
      <Popover
        open={open && active}
        onOpenChange={(next) => {
          if (next) {
            closePrevious?.()
            closePrevious = () => setOpen(false)
          }
          setOpen(next)
        }}
      >
        <PopoverTrigger render={trigger}>{children}</PopoverTrigger>
        <PopoverContent className={tipClass} side="top">{content}</PopoverContent>
      </Popover>
    )
  }
  return (
    <Tooltip disabled={!active}>
      <TooltipTrigger render={trigger}>{children}</TooltipTrigger>
      <TooltipContent className="wrap-anywhere">{content}</TooltipContent>
    </Tooltip>
  )
}

type TruncatedTextProps = Omit<React.ComponentProps<"span">, "children"> & {
  children: string
  /** How many lines to show before the ellipsis. */
  lines?: number
}

export default function TruncatedText({ children, className, lines = 1, ...props }: TruncatedTextProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const [cut, setCut] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setCut(el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight)
    measure()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [children, lines])
  return (
    <RevealOnDemand
      ref={ref}
      active={cut}
      content={children}
      data-slot="truncated-text"
      data-truncated={cut || undefined}
      style={{ "--tt-lines": lines } as React.CSSProperties}
      className={cn("block min-w-0", lines === 1 ? "truncate" : "line-clamp-(--tt-lines) break-words", className)}
      {...props}
    >
      {children}
    </RevealOnDemand>
  )
}

export { TruncatedText }
