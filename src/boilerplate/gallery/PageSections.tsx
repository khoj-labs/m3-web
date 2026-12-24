import { AppAlertsSection } from "./AppAlertsSection"
import { HeaderSection, NavSection, SideNavSection, UserSettingsSection } from "./ChromeSections"
import { AppShellSection, BrandedLayoutSection } from "./LayoutSections"
import { ListPageExtrasSection, ListPageFiltersSection } from "./ListPageExtrasSections"
import { EmptyStateSection, ListPageSection } from "./ListPageSections"
import { PageHeaderSection } from "./PageHeaderSection"
import { CanonicalLinkSection, DropTrailingSlashSection, PageNotFoundSection, PrivateRouteSection } from "./RoutingSections"

export function PageComponentsGroup() {
  return (
    <>
      <HeaderSection />
      <PageHeaderSection />
      <ListPageSection />
      <ListPageFiltersSection />
      <ListPageExtrasSection />
      <EmptyStateSection />
      <PrivateRouteSection />
      <DropTrailingSlashSection />
      <CanonicalLinkSection />
      <AppAlertsSection />
      <NavSection />
      <SideNavSection />
      <UserSettingsSection />
      <PageNotFoundSection />
      <BrandedLayoutSection />
      <AppShellSection />
    </>
  )
}
