/** A number in compact form (12k, 1.2M), tabular. Use when a count must fit a cell; exact value shows on demand. */
import { RevealOnDemand } from "@/boilerplate/common/TruncatedText"
import { formatCompact, formatExact } from "@/boilerplate/utils/format"
import { cn } from "@/lib/utils"

type CompactNumberProps = Omit<React.ComponentProps<"span">, "children"> & { value: number }

export default function CompactNumber({ className, value, ...props }: CompactNumberProps) {
  const compact = formatCompact(value)
  const exact = formatExact(value)
  return (
    <RevealOnDemand
      active={compact !== exact && exact !== ""}
      content={exact}
      data-slot="compact-number"
      className={cn("relative inline-block text-right tabular-nums", className)}
      {...props}
    >
      <span aria-hidden="true">{compact}</span>
      <span className="sr-only">{exact}</span>
    </RevealOnDemand>
  )
}

export { CompactNumber }
