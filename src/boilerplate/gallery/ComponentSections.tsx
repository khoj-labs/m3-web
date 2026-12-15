import { FolderIcon, HouseIcon } from "lucide-react"
import { useState } from "react"
import ActionButtonGroup from "@/boilerplate/common/ActionButtonGroup"
import BreadcrumbsNavigation from "@/boilerplate/common/BreadcrumbsNavigation"
import SpinnerButton from "@/boilerplate/common/SpinnerButton"
import { Button } from "@/components/ui/button"
import { Section, Row } from "@/gallery/Section"
import { OffsetPaginatorSection } from "./OffsetListSections"
import Snippet from "./Snippet"
import { SpinnerSection } from "./SpinnerSection"
import { CompactNumberSection, TruncatedTextSection } from "./TruncationSections"

export function ComponentsGroup() {
  const [busy, setBusy] = useState(false)

  return (
    <>
      <Section name="ActionButtonGroup" title="ActionButtonGroup">
        <ActionButtonGroup>
          <Button variant="ghost">Cancel</Button>
          <Button variant="outline">Save draft</Button>
          <Button>Publish</Button>
        </ActionButtonGroup>
        <Snippet code={`<ActionButtonGroup>
  <Button variant="ghost">Cancel</Button>
  <Button>Publish</Button>
</ActionButtonGroup>`} />
      </Section>

      <Section name="BreadcrumbsNavigation" title="BreadcrumbsNavigation">
        <BreadcrumbsNavigation items={[
          { href: "#BreadcrumbsNavigation", icon: <HouseIcon />, label: "Home" },
          { href: "#projects", icon: <FolderIcon />, label: "Projects" },
          { href: "#details", label: "Details (current page)" },
        ]} />
        <Snippet code={`<BreadcrumbsNavigation
  items={[
    { href: "/", icon: <House />, label: "Home" },
    { href: "/projects", label: "Projects" },
    { href: "/projects/42", label: "Details" }, // last item is the current page
  ]}
/>`} />
      </Section>

      <SpinnerSection />
      <TruncatedTextSection />
      <CompactNumberSection />

      <Section name="SpinnerButton" title="SpinnerButton">
        <Row label="Click to load for 1.5s / always loading / disabled">
          <SpinnerButton
            isLoading={busy}
            onClick={() => {
              setBusy(true)
              setTimeout(() => setBusy(false), 1500)
            }}
          >
            Save
          </SpinnerButton>
          <SpinnerButton isLoading variant="secondary">Loading</SpinnerButton>
          <SpinnerButton isLoading variant="outline">Outline loading</SpinnerButton>
          <SpinnerButton disabled>Disabled</SpinnerButton>
        </Row>
        <Snippet code={`<SpinnerButton isLoading={saving} onClick={save}>
  Save
</SpinnerButton>`} />
      </Section>
      <OffsetPaginatorSection />
    </>
  )
}
