import { ArrowUpIcon } from "lucide-react"
import { lazy, Suspense, useEffect, useState } from "react"
import AppAlerts from "@/boilerplate/common/AppAlerts"
import Spinner from "@/boilerplate/common/Spinner"
import { ComponentsGroup } from "@/boilerplate/gallery/ComponentSections"
import { UtilsGroup } from "@/boilerplate/gallery/UtilSections"
import { BottomNavigation, BottomNavigationItem } from "@/components/ui/bottom-navigation"
import { Fab } from "@/components/ui/fab"
import { Toaster } from "@/components/ui/sonner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Typography } from "@/components/ui/typography"
import { SiteAppBar } from "@/site/SiteAppBar"
import { SiteFooter } from "@/site/SiteFooter"
import { DisplaySections } from "./DisplaySections"
import { FormSections } from "./FormSections"
import { GalleryNav } from "./GalleryNav"
import { tabs } from "./galleryTabs"
import { OverlaySections } from "./OverlaySections"
import { ThemeSection, useThemePreview } from "./ThemeSection"
import { useScrollY } from "./useScrollY"
import { useSectionFromHash } from "./useSectionFromHash"

// Lazy: the page components pull in the full lucide icon map for the PageHeader playground.
const PageComponentsGroup = lazy(() => import("@/boilerplate/gallery/PageSections").then((m) => ({ default: m.PageComponentsGroup })))

/** The URL hash is `#<tab>` (#components | #page-components | #utils), or `#<tab>/<section>` from a catalog link. */
const hashTab = () => window.location.hash.slice(1).split("/")[0]
const tabFromHash = () => tabs.find((t) => t.value === hashTab())?.value ?? tabs[0].value

export default function Gallery() {
  const [tab, setTab] = useState(tabFromHash)
  const [theme, setTheme] = useState("")
  const y = useScrollY()
  useThemePreview(theme)
  useSectionFromHash()

  useEffect(() => {
    const onHash = () => {
      const hash = hashTab()
      if (tabs.some((t) => t.value === hash)) setTab(hash)
    }
    window.addEventListener("hashchange", onHash)
    return () => window.removeEventListener("hashchange", onHash)
  }, [])

  function select(value: string) {
    setTab(value)
    window.history.replaceState(null, "", `#${value}`)
    window.scrollTo({ top: 0 })
  }

  return (
    <AppAlerts>
      <TooltipProvider>
        <SiteAppBar elevated={y > 8} />

        <div className="mx-auto max-w-6xl px-4 pt-4 pb-12">
          <Tabs value={tab} onValueChange={select}>
            <TabsList variant="line" className="hidden md:inline-flex">
              {tabs.map(({ Icon, label, value }) => (
                <TabsTrigger key={value} value={value}><Icon />{label}</TabsTrigger>
              ))}
            </TabsList>

            {tabs.map(({ description, value }) => (
              <TabsContent key={value} value={value} className="mt-4">
                <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
                  <aside className="hidden lg:block">
                    <div className="sticky top-20"><GalleryNav tab={tab} /></div>
                  </aside>
                  <main className="min-w-0 [&>[data-group]:last-child>section:last-of-type]:border-b-0">
                    <Typography tone="muted">{description}</Typography>
                    {value === "components" && (
                      <>
                        <div data-group="Theme"><ThemeSection theme={theme} onThemeChange={setTheme} /></div>
                        <div data-group="Inputs"><FormSections /></div>
                        <div data-group="Display"><DisplaySections /></div>
                        <div data-group="Overlays"><OverlaySections /></div>
                        <div data-group="Boilerplate"><ComponentsGroup /></div>
                      </>
                    )}
                    {value === "page-components" && (
                      <div data-group="Page components">
                        <Suspense fallback={<Spinner />}><PageComponentsGroup /></Suspense>
                      </div>
                    )}
                    {value === "utils" && <div data-group="Utils"><UtilsGroup /></div>}
                  </main>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        <SiteFooter className="pb-20 md:pb-0" /> {/* pb clears the mobile bottom navigation */}

        <BottomNavigation className="md:hidden" position="fixed" value={tab} onValueChange={select}>
          {tabs.map(({ Icon, label, value }) => (
            <BottomNavigationItem key={value} value={value} icon={<Icon />} label={label} />
          ))}
        </BottomNavigation>

        {y > 400 && (
          <Fab size="sm" variant="secondary" aria-label="Back to top" className="fixed right-4 bottom-24 z-40 md:bottom-6" onClick={() => window.scrollTo({ behavior: "smooth", top: 0 })}>
            <ArrowUpIcon />
          </Fab>
        )}
      </TooltipProvider>
      <Toaster />
    </AppAlerts>
  )
}
