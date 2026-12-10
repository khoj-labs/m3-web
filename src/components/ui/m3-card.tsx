/** shadcn Card, raised by default, optionally checkable. Use when you want Card; import it from here, not ./card. */
import type { VariantProps } from "class-variance-authority"
import { CheckIcon } from "lucide-react"
import { useState } from "react"
import { Card as ShadcnCard, CardTitle as ShadcnCardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { cardVariants, checkableClasses, checkedClasses, nestedControl } from "./m3-card.variants"

type CardProps = React.ComponentProps<typeof ShadcnCard> &
  VariantProps<typeof cardVariants> & {
    /** Makes the card a checkbox (controlled). Pair with `onCheckedChange`. */
    checked?: boolean
    /** Makes the card a checkbox (uncontrolled), starting in this state. */
    defaultChecked?: boolean
    /** Called with the new state when the card is clicked or Space/Enter is pressed. */
    onCheckedChange?: (checked: boolean) => void
  }

/**
 * shadcn's Card, raised to level 1 unless `raised` says otherwise. Setting `checked`, `defaultChecked` or
 * `onCheckedChange` makes it a checkbox: it sinks when checked and a `CardEyebrow` shows a check mark.
 * Clicks on buttons and links inside the card do not toggle it.
 */
function Card({
  checked,
  className,
  defaultChecked,
  onCheckedChange,
  onClick,
  onKeyDown,
  raised,
  ...props
}: CardProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultChecked ?? false)
  const checkable = checked !== undefined || defaultChecked !== undefined || onCheckedChange !== undefined
  const isChecked = checkable && (checked ?? uncontrolled)
  const level = raised === undefined || raised === null ? 1 : raised

  const toggle = () => {
    setUncontrolled(!isChecked)
    onCheckedChange?.(!isChecked)
  }

  const checkableProps: React.ComponentProps<"div"> = checkable
    ? {
        "aria-checked": isChecked,
        role: "checkbox",
        tabIndex: 0,
        onClick: (event) => {
          onClick?.(event)
          const control = (event.target as HTMLElement).closest(nestedControl)
          if (!event.defaultPrevented && (!control || control === event.currentTarget)) toggle()
        },
        onKeyDown: (event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || event.target !== event.currentTarget) return
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault()
            toggle()
          }
        },
      }
    : { onClick, onKeyDown }

  return (
    <ShadcnCard
      data-raised={level ? (level === true ? 1 : level) : undefined}
      data-checked={isChecked ? "" : undefined}
      className={cn(
        cardVariants({ raised: isChecked ? false : level }),
        checkable && checkableClasses,
        isChecked && checkedClasses,
        className
      )}
      {...checkableProps}
      {...props}
    />
  )
}

/** M3 label-medium line above the title. In a checked Card it leads with a check mark. */
function CardEyebrow({ children, className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-eyebrow"
      className={cn("flex items-center gap-1 text-xs font-medium tracking-wide text-md-on-surface-variant", className)}
      {...props}
    >
      <CheckIcon aria-hidden="true" className="hidden size-4 text-md-primary group-data-checked/card:block" />
      {children}
    </p>
  )
}

/** M3 headline-small: 24px / 32px regular; size="sm" cards use 18px / 24px. The size carries the hierarchy. */
function CardTitle({ className, ...props }: React.ComponentProps<typeof ShadcnCardTitle>) {
  return (
    <ShadcnCardTitle
      className={cn("text-2xl leading-8 font-normal group-data-[size=sm]/card:text-lg group-data-[size=sm]/card:leading-6", className)}
      {...props}
    />
  )
}

export { Card, CardEyebrow, CardTitle, cardVariants, type CardProps }
export { CardAction, CardContent, CardDescription, CardFooter, CardHeader } from "@/components/ui/card"
