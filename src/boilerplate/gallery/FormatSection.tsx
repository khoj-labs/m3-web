import { useState } from "react"
import {
  formatCompact, formatCost, formatDuration, formatExact, truncateMiddle,
} from "@/boilerplate/utils/format"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Typography } from "@/components/ui/typography"
import { Section } from "@/gallery/Section"
import { Field } from "./GalleryField"
import Snippet from "./Snippet"

const NUMBERS = [0, 999, 999.95, 12_345, 1_234_567, 999_950, 3.4e9, -1500, Number.MAX_SAFE_INTEGER, Infinity, NaN]
const DURATIONS = [420, 3400, 59_500, 125_000, 3_900_000]
const COSTS = [0, 1.234, 12.5, null]

export function FormatSection() {
  const [text, setText] = useState("/Users/me/code/khojlabs/m3-web/src/boilerplate/utils/format.ts")
  const [max, setMax] = useState("24")
  const limit = Number(max)

  return (
    <Section name="format" title="format">
      <Typography tone="muted">
        Pure formatters: formatCompact and formatExact for numbers, formatDuration, formatCost, and
        truncateMiddle for ids and paths. Show the short form in the cell and the exact one on hover.
      </Typography>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Input</TableHead><TableHead>formatCompact</TableHead><TableHead>formatExact</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {NUMBERS.map((n) => (
            <TableRow key={String(n)}>
              <TableCell>{String(n)}</TableCell>
              <TableCell>{formatCompact(n) || '"" (empty)'}</TableCell>
              <TableCell>{formatExact(n) || '"" (empty)'}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Table>
        <TableHeader>
          <TableRow><TableHead>Input</TableHead><TableHead>Output</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {DURATIONS.map((ms) => (
            <TableRow key={`d${ms}`}><TableCell>formatDuration({ms})</TableCell><TableCell>{formatDuration(ms)}</TableCell></TableRow>
          ))}
          {COSTS.map((c) => (
            <TableRow key={`c${c}`}><TableCell>formatCost({String(c)})</TableCell><TableCell>{formatCost(c)}</TableCell></TableRow>
          ))}
        </TableBody>
      </Table>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_8rem]">
        <Field id="fmt-text" label="truncateMiddle text">
          <Input id="fmt-text" value={text} onChange={(e) => setText(e.target.value)} />
        </Field>
        <Field id="fmt-max" label="max">
          <Input id="fmt-max" type="number" value={max} onChange={(e) => setMax(e.target.value)} />
        </Field>
      </div>
      <Typography title={text}>{truncateMiddle(text, Number.isNaN(limit) ? 0 : limit)}</Typography>
      <Snippet code={`import { formatCompact, formatExact, truncateMiddle } from "@/boilerplate/utils/format"

formatCompact(12345)       // "12k"  (k lowercase; M, B, T uppercase)
formatExact(1234567.891)   // "1,234,567.89"; null, undefined, NaN give "" so you pick the empty state
formatDuration(125000)     // "2 min 5 s"
formatCost(null)           // "n/a"
<span title={id}>{truncateMiddle(id, 16)}</span>   // both ends kept, emoji never split`} />
    </Section>
  )
}
