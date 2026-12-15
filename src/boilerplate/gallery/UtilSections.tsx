import { AnalyticsSection } from "./AnalyticsSection"
import { CacheSection, ConstantsSection } from "./CacheSection"
import { ErrorBoundarySection } from "./ErrorBoundarySection"
import { ErrorCodesSection } from "./ErrorCodesSection"
import { FormatSection } from "./FormatSection"
import { HttpSection, ApiUrlsSection } from "./HttpSection"
import { LoggerSection } from "./LoggerSection"
import { UseOffsetListSection } from "./OffsetListSections"

export function UtilsGroup() {
  return (
    <>
      <LoggerSection />
      <AnalyticsSection />
      <ErrorCodesSection />
      <ErrorBoundarySection />
      <HttpSection />
      <ApiUrlsSection />
      <CacheSection />
      <FormatSection />
      <UseOffsetListSection />
      <ConstantsSection />
    </>
  )
}
