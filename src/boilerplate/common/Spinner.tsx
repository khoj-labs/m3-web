/** Spinning loader, inline or centred on the page. Use when content is loading. */
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2Icon } from "lucide-react"
import { cn } from "@/lib/utils"

const spinnerVariants = cva("animate-spin text-primary", {
  variants: { size: { sm: "size-4", default: "size-8", lg: "size-12" } },
  defaultVariants: { size: "default" },
})

type SpinnerProps = React.ComponentProps<"div"> &
  VariantProps<typeof spinnerVariants> &
  (
    | {
      /**
       * Covers the nearest positioned parent (give it `relative`) with a scrim,
       * the icon kept in view while the content scrolls. For stale content
       * that is being replaced.
       */
      bgOverlay: true
      fullPage?: false
    }
    | {
      bgOverlay?: false
      /** Centre in the viewport (upper third), like the original absolute spinner. */
      fullPage?: boolean
    }
  )

export default function Spinner({ className, size, fullPage = false, bgOverlay = false, ...props }: SpinnerProps) {
  if (bgOverlay) {
    return (
      <div
        role="status"
        aria-label="Loading"
        data-slot="spinner"
        data-overlay=""
        className={cn("absolute inset-0 z-10 bg-md-surface/60", className)}
        {...props}
      >
        <div className="sticky top-1/2 flex justify-center py-10">
          <Loader2Icon className={spinnerVariants({ size })} />
        </div>
      </div>
    )
  }
  return (
    <div
      role="status"
      aria-label="Loading"
      data-slot="spinner"
      className={cn(
        "flex items-center justify-center",
        fullPage ? "fixed top-[35%] left-1/2 -translate-x-1/2" : "w-full py-10",
        className
      )}
      {...props}
    >
      <Loader2Icon className={spinnerVariants({ size })} />
    </div>
  )
}

export { Spinner, spinnerVariants }
