import { useEffect, useState } from "react"
import { Logger, onLog, setLogUserId, type Level, type LogEntry } from "@/boilerplate/utils/logger"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Typography } from "@/components/ui/typography"
import { Section, Row } from "@/gallery/Section"
import { Field } from "./GalleryField"
import Snippet from "./Snippet"
import { Pre, prettyJson } from "./UtilSectionParts"

export function LoggerSection() {
  const [entries, setEntries] = useState<LogEntry[]>([])
  const [logCode, setLogCode] = useState("DEMO-CODE: Something happened")
  const [logLevel, setLogLevel] = useState<Level>("info")
  const [logDetails, setLogDetails] = useState("extra details")
  const [logUser, setLogUser] = useState("ada")

  useEffect(() => onLog((entry) => setEntries((prev) => [entry, ...prev].slice(0, 4))), [])

  return (
    <Section name="logger" title="logger">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_9rem_1fr_auto]">
        <Field id="lg-code" label="Error code">
          <Input id="lg-code" value={logCode} onChange={(e) => setLogCode(e.target.value)} />
        </Field>
        <Field id="lg-level" label="Level">
          <Select value={logLevel} onValueChange={(v) => setLogLevel(v as Level)}>
            <SelectTrigger id="lg-level"><SelectValue /></SelectTrigger>
            <SelectContent>
              {(["info", "warn", "error"] as const).map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field id="lg-details" label="Details">
          <Input id="lg-details" value={logDetails} onChange={(e) => setLogDetails(e.target.value)} />
        </Field>
        <Button onClick={() => Logger[logLevel](logCode, logDetails)}>Log</Button>
      </div>
      <Row label="Attribute logs to a user">
        <Input aria-label="User id" className="w-40" value={logUser} onChange={(e) => setLogUser(e.target.value)} />
        <Button variant="outline" onClick={() => setLogUserId(logUser)}>setLogUserId</Button>
      </Row>
      <Typography variant="caption" tone="muted">
        Entries below come from onLog(); the same entry is also written to the browser console.
      </Typography>
      <Pre>{entries.length ? prettyJson(entries) : "No entries yet. Press Log."}</Pre>
      <Snippet code={`Logger.error("API-404", error)              // code first, details second
setLogUserId(user.id)                       // attribute later logs to a user
const stop = onLog(({ logObject, args }) => sendToSentry(logObject, args))`} />
    </Section>
  )
}
