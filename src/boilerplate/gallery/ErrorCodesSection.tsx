import { useState } from "react"
import { ApiError, ErrorCodes, errorCodeFromStatus } from "@/boilerplate/utils/errorCodes"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Typography } from "@/components/ui/typography"
import { Section, Row } from "@/gallery/Section"
import Snippet from "./Snippet"

export function ErrorCodesSection() {
  const [statusText, setStatusText] = useState("404")

  const status = Number(statusText)
  const codeRows = Object.entries(ErrorCodes).flatMap(([group, codes]) =>
    Object.entries(codes).map(([key, value]) => ({ group, key, value }))
  )

  return (
    <Section name="errorCodes" title="errorCodes">
      <Row label="Map an HTTP status to a code (0 = no response)">
        <Input
          aria-label="HTTP status"
          className="w-28"
          inputMode="numeric"
          value={statusText}
          onChange={(e) => setStatusText(e.target.value)}
        />
        {Number.isFinite(status) && (
          <>
            <Badge variant="secondary">{errorCodeFromStatus(status)}</Badge>
            <Typography variant="caption" tone="muted">
              {`new ApiError(${status}) → status ${new ApiError(status).status}, code "${new ApiError(status).code}"`}
            </Typography>
          </>
        )}
      </Row>
      <Table>
        <TableHeader>
          <TableRow><TableHead>Group</TableHead><TableHead>Key</TableHead><TableHead>Value</TableHead></TableRow>
        </TableHeader>
        <TableBody>
          {codeRows.map((r) => (
            <TableRow key={`${r.group}.${r.key}`}>
              <TableCell>{r.group}</TableCell>
              <TableCell>{r.key}</TableCell>
              <TableCell>{r.value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Snippet code={`throw new ApiError(404, "Connection not found")   // .status = 404, .code = "API-404"
errorCodeFromStatus(503)                         // "API-503"
if (isApiError(error)) Logger.error(error.code, error)`} />
    </Section>
  )
}
