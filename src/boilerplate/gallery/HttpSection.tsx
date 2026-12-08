import { useState } from "react"
import { baseUrl } from "@/boilerplate/utils/apiUrls"
import apiUrls from "@/boilerplate/utils/apiUrls"
import { isApiError } from "@/boilerplate/utils/errorCodes"
import http from "@/boilerplate/utils/http"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table"
import { Typography } from "@/components/ui/typography"
import { Section, Row } from "@/gallery/Section"
import { Field } from "./GalleryField"
import Snippet from "./Snippet"
import { Pre, prettyJson } from "./UtilSectionParts"

// Nothing listens on port 1, so requests to it fail fast with a network error.
export const UNREACHABLE_BASE_URL = "http://localhost:1"

export function HttpSection() {
  const [url, setUrl] = useState("/demo/connections.json")
  const [response, setResponse] = useState("")
  const [sending, setSending] = useState(false)

  async function send() {
    setSending(true)
    try { setResponse(prettyJson(await http.get(url))) }
    catch (error) {
      setResponse(isApiError(error)
        ? prettyJson({
          code: error.code, message: error.message, name: error.name, reason: error.reason, status: error.status,
        })
        : String(error))
    }
    finally { setSending(false) }
  }

  return (
    <Section name="http" title="http">
      <Row label="Presets">
        <Button variant="outline" size="sm" onClick={() => setUrl("/demo/connections.json")}>Success</Button>
        <Button variant="outline" size="sm" onClick={() => setUrl("/demo/empty.json")}>Empty list</Button>
        <Button variant="outline" size="sm" onClick={() => setUrl(`${UNREACHABLE_BASE_URL}/x`)}>Network failure</Button>
      </Row>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <Field id="ht-url" label="GET URL">
          <Input id="ht-url" value={url} onChange={(e) => setUrl(e.target.value)} />
        </Field>
        <Button disabled={sending} onClick={send}>{sending ? "Sending…" : "Send"}</Button>
      </div>
      <Typography variant="caption" tone="muted">
        Sends X-Request-ID, X-Session-ID and, if you saved one in the cache section under “token”, a bearer token.
        Failures throw ApiError.
      </Typography>
      <Pre>{response || "No response yet."}</Pre>
      <Snippet code={`configureHttp({ baseUrl: "https://api.example.com", getToken: () => session.token })
const connections = await http.get<Connection[]>("/connections")
await http.post("/connections", { name: "Postgres" })   // throws ApiError on failure
await http.upload("/imports", formData)                 // multipart; 1-hour timeout unless you pass one
// ApiError.reason carries the error body's optional { reason }, e.g. "invalid_zip"`} />
    </Section>
  )
}

export function ApiUrlsSection() {
  return (
    <Section name="apiUrls" title="apiUrls">
      <Table>
        <TableBody>
          <TableRow>
            <TableCell>VITE_API_HOST</TableCell>
            <TableCell>{import.meta.env.VITE_API_HOST ?? "(unset, so same origin)"}</TableCell>
          </TableRow>
          <TableRow><TableCell>baseUrl</TableCell><TableCell>{baseUrl}</TableCell></TableRow>
          <TableRow><TableCell>apiUrls.status</TableCell><TableCell>{apiUrls.status}</TableCell></TableRow>
        </TableBody>
      </Table>
      <Snippet code={`import apiUrls from "./utils/apiUrls"
const status = await http.get(apiUrls.status)   // base from VITE_API_HOST`} />
    </Section>
  )
}
