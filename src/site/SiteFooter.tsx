import { Typography } from "@/components/ui/typography"
import { cn } from "@/lib/utils"
import { khojLabsLogo, repoUrl } from "./SiteAppBar"

const links = [
  { href: "/", label: "Home" },
  { href: "/gallery", label: "Gallery" },
  { href: "/llms.txt", label: "llms.txt" },
  { href: repoUrl, label: "GitHub" },
]

const linkClass = "text-sm text-md-on-surface-variant underline-offset-4 hover:text-md-on-surface hover:underline"

/** The footer on every page: who makes `project` and where to go next. */
export function SiteFooter({ className, project = "m3" }: { className?: string; project?: string }) {
  return (
    <footer className={cn("border-t border-md-outline-variant", className)}>
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-10">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href="https://khojlabs.com" target="_blank" rel="noreferrer" className="flex items-center gap-3">
            <img src={khojLabsLogo} alt="" className="size-8 rounded-lg" />
            <Typography variant="title">Khoj Labs</Typography>
          </a>
          <nav aria-label="Footer" className="flex flex-wrap gap-4 sm:ml-auto">
            {links.map(({ href, label }) => (
              <a key={href} href={href} className={linkClass} {...(href.startsWith("http") && { rel: "noreferrer", target: "_blank" })}>
                {label}
              </a>
            ))}
          </nav>
        </div>
        <Typography tone="muted">{project} is a Khoj Labs project</Typography>
        <Typography variant="caption" tone="muted">
          &copy; {new Date().getFullYear()} Khoj Labs. {project} is open source under Apache-2.0.
        </Typography>
      </div>
    </footer>
  )
}
