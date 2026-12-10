import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Section } from "./Section"

export function AccordionSection() {
  return (
    <Section name="accordion" title="Accordion">
      <Accordion defaultValue={["a"]} className="max-w-md">
        <AccordionItem value="a">
          <AccordionTrigger>Open by default</AccordionTrigger>
          <AccordionContent>Content A.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>Collapsed</AccordionTrigger>
          <AccordionContent>Content B.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="c" disabled>
          <AccordionTrigger>Disabled</AccordionTrigger>
          <AccordionContent>Content C.</AccordionContent>
        </AccordionItem>
      </Accordion>
      <Accordion multiple defaultValue={["x", "y"]} className="max-w-md">
        <AccordionItem value="x">
          <AccordionTrigger>Multiple open 1</AccordionTrigger>
          <AccordionContent>X</AccordionContent>
        </AccordionItem>
        <AccordionItem value="y">
          <AccordionTrigger>Multiple open 2</AccordionTrigger>
          <AccordionContent>Y</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Section>
  )
}
