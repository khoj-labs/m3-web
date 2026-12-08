import { useState } from "react"
import Spinner from "@/boilerplate/common/Spinner"
import { Button } from "@/components/ui/button"
import { Typography } from "@/components/ui/typography"
import { Row, Section } from "@/gallery/Section"
import Frame from "./Frame"
import Snippet from "./Snippet"

export function SpinnerSection() {
  const [fullPage, setFullPage] = useState(false)

  return (
          <Section name="Spinner" title="Spinner">
            <Row label="Sizes">
              <Spinner size="sm" className="w-auto py-0" />
              <Spinner className="w-auto py-0" />
              <Spinner size="lg" className="w-auto py-0" />
            </Row>
            <Row label="fullPage (positioned in the upper third of its container)">
              <Button
                variant="outline"
                onClick={() => {
                  setFullPage(true)
                  setTimeout(() => setFullPage(false), 2000)
                }}
              >
                Show for 2s
              </Button>
            </Row>
            <Frame className="h-40">
              {fullPage ? (
                <Spinner fullPage />
              ) : (
                <Typography tone="muted" className="p-4">
                  Container for the fullPage spinner
                </Typography>
              )}
            </Frame>
            <Row label="bgOverlay (scrim over the nearest positioned parent, for stale content being replaced)">
              <div className="relative h-24 w-full rounded-xl border border-border p-4">
                <Typography>Rows that are being refreshed stay visible underneath.</Typography>
                <Spinner bgOverlay />
              </div>
            </Row>
            <Snippet code={`<Spinner />               // inline, centred in its container
    <Spinner size="lg" />      // sm | default | lg
    <Spinner fullPage />       // fixed, upper third of the viewport
    <div className="relative">
      <List>{rows}</List>
      <Spinner bgOverlay />    // scrim over the positioned parent while rows reload
    </div>`} />
          </Section>
  )
}
