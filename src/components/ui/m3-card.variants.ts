import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

/**
 * Raised levels. Light: a lighter surface and an elevation shadow. Dark: the shadow is invisible on the near-black
 * page, so `dark:` swaps it for a light top edge (plus a faint halo at 2). `true` is level 1, the default;
 * `raised={false}` gives the plain shadcn Card.
 */
const cardVariants = cva("", {
  variants: {
    raised: {
      false: "",
      true: "bg-md-surface-raised shadow-elevation-1 dark:shadow-raised-1",
      1: "bg-md-surface-raised shadow-elevation-1 dark:shadow-raised-1",
      2: "bg-md-surface-raised shadow-elevation-2 dark:shadow-raised-2",
    },
  },
  defaultVariants: { raised: 1 },
})

/** A checked card sinks: no shadow, one tone deeper than the page, primary outline. */
const checkedClasses =
  "shadow-none dark:shadow-none bg-md-surface-container-highest dark:bg-md-surface-container-low ring-md-primary"

const checkableClasses = cn(
  "cursor-pointer select-none transition-[box-shadow,background-color]",
  "duration-(--motion-duration-short) ease-standard",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-md-primary"
)

const nestedControl = "a, button, input, select, textarea, [role=button], [role=checkbox], [role=menuitem]"

export { cardVariants, checkableClasses, checkedClasses, nestedControl }
