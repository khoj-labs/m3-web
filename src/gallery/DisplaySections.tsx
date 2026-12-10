import { AppBarSection, BottomNavigationSection } from "./DisplayAppBarSections"
import { CardSection } from "./DisplayCardSections"
import { AccordionSection } from "./DisplayContainerSections"
import { AlertSection, ProgressSection, SkeletonSection, TableSection } from "./DisplayDataSections"
import { CollapsibleSection, ListSection } from "./DisplayListSections"
import { BreadcrumbSection, PaginationSection } from "./DisplayNavigationSections"
import { AvatarSection, BadgeSection, PaperSection, SeparatorSection, TypographySection } from "./DisplayPrimitiveSections"
import { StepperSection } from "./DisplayStepperSections"
import { TabsSection } from "./DisplayTabsSections"

/** Display sections in alphabetical order by title (the left index follows the page order). */
export function DisplaySections() {
  return (
    <>
      <AccordionSection />
      <AlertSection />
      <AppBarSection />
      <AvatarSection />
      <BadgeSection />
      <BottomNavigationSection />
      <BreadcrumbSection />
      <CardSection />
      <CollapsibleSection />
      <ListSection />
      <PaginationSection />
      <PaperSection />
      <ProgressSection />
      <SeparatorSection />
      <SkeletonSection />
      <StepperSection />
      <TableSection />
      <TabsSection />
      <TypographySection />
    </>
  )
}
