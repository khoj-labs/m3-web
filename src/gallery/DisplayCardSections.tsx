import { MoreVerticalIcon } from "lucide-react"
import { useState } from "react"
import Snippet from "@/boilerplate/gallery/Snippet"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardEyebrow,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/m3-card"
import { Section, Row } from "./Section"

export function CardSection() {
  const [plan, setPlan] = useState("pro")
  return (
    <Section name="m3-card" also="card" title="Card">
      <Row label="Default (raised) / small / with action / with image placeholder" className="items-start">
        <Card className="w-64">
          <CardHeader>
            <CardTitle>Card title</CardTitle>
            <CardDescription>Card description</CardDescription>
          </CardHeader>
          <CardContent>Content goes here.</CardContent>
          <CardFooter className="gap-2">
            <Button size="sm">Save</Button>
            <Button size="sm" variant="ghost">Cancel</Button>
          </CardFooter>
        </Card>
        <Card size="sm" className="w-64">
          <CardHeader>
            <CardTitle>Small card</CardTitle>
            <CardAction>
              <Button size="icon-sm" variant="ghost" aria-label="more"><MoreVerticalIcon /></Button>
            </CardAction>
          </CardHeader>
          <CardContent>Compact spacing.</CardContent>
        </Card>
        <Card className="w-64">
          <div className="h-24 bg-md-primary-container" />
          <CardHeader><CardTitle>Media</CardTitle></CardHeader>
        </Card>
      </Row>
      <Row
        label="raised={false} / raised (default, = 1) / raised={2}. Dark mode lifts with a light top edge, not a shadow."
        className="items-start"
      >
        <Card raised={false} className="w-56">
          <CardHeader><CardTitle>Card</CardTitle><CardDescription>plain</CardDescription></CardHeader>
          <CardContent>Same content, default surface.</CardContent>
        </Card>
        <Card className="w-56">
          <CardHeader><CardTitle>raised</CardTitle><CardDescription>level 1, the default</CardDescription></CardHeader>
          <CardContent>Same content, raised surface.</CardContent>
        </Card>
        <Card raised={2} className="w-56">
          <CardHeader><CardTitle>raised=&#123;2&#125;</CardTitle><CardDescription>level 2</CardDescription></CardHeader>
          <CardContent>Same content, raised surface.</CardContent>
        </Card>
      </Row>
      <Snippet code={`import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/m3-card"

<Card>
  <CardHeader><CardTitle>Revenue</CardTitle></CardHeader>
  <CardContent>Chart goes here.</CardContent>
</Card>`} />
      <Row
        label="Checkable: click or Space/Enter. Checked sinks (no shadow, deeper tone) and the eyebrow shows a check."
        className="items-start"
      >
        {[
          { id: "starter", name: "Starter", text: "Core features for personal projects." },
          { id: "pro", name: "Pro", text: "Unlimited access and priority support." },
        ].map((p) => (
          <Card key={p.id} size="sm" className="w-56" checked={plan === p.id} onCheckedChange={() => setPlan(p.id)}>
            <CardHeader>
              <CardEyebrow>Plan</CardEyebrow>
              <CardTitle>{p.name}</CardTitle>
              <CardDescription>{p.text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
        <Card size="sm" className="w-56" defaultChecked>
          <CardHeader><CardEyebrow>Add-on</CardEyebrow><CardTitle>Backups (uncontrolled)</CardTitle></CardHeader>
        </Card>
      </Row>
      <Snippet code={`import { Card, CardEyebrow, CardHeader, CardTitle } from "@/components/ui/m3-card"

const [pro, setPro] = useState(false)

// checked, defaultChecked or onCheckedChange makes the card a checkbox (role, keyboard, aria-checked).
<Card checked={pro} onCheckedChange={setPro}>
  <CardHeader>
    <CardEyebrow>Plan</CardEyebrow>
    <CardTitle>Pro</CardTitle>
  </CardHeader>
</Card>`} />
    </Section>
  )
}
