import Spinner from "@/boilerplate/common/Spinner"
import { Paper } from "@/components/ui/paper"
import { Typography } from "@/components/ui/typography"
import { SiteAppBar } from "@/site/SiteAppBar"
import { SiteFooter } from "@/site/SiteFooter"
import { useCatalog } from "./catalog"
import { LandingBody } from "./LandingBody"
import { LandingLinks } from "./LandingLinks"

/** The `/` page: what m3 is, how to install it and the catalog. Everything comes from /catalog.json. */
export default function LandingPage() {
  const { catalog, failed } = useCatalog()
  return (
    <div className="flex min-h-svh flex-col">
      <SiteAppBar />
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-4 pt-6 pb-16">
        <LandingLinks />
        {catalog && <LandingBody catalog={catalog} />}
        {failed && (
          <Paper variant="outlined" elevation={0} className="flex flex-col gap-2 p-4">
            <Typography variant="title">The catalog could not be loaded</Typography>
            <Typography tone="muted">The install commands come from /catalog.json, which did not load. The visual gallery at /gallery still works.</Typography>
          </Paper>
        )}
        {!catalog && !failed && <Spinner />}
      </main>
      <SiteFooter />
    </div>
  )
}
