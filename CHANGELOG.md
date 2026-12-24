# Changelog

All notable changes to m3-web are documented here.
This project follows [Semantic Versioning](https://semver.org).

## [Unreleased]
### Changed
- `http` keeps the error body's `code`; without one the code is `API-<status>` for any status (`errorCodeFromStatus(503)` is `API-503`). `ApiError` takes an optional fourth `code` argument.
- Code strings changed, so update anything that matches on them: `ErrorCodes.api` `badRequest`, `conflict`, `forbidden`, `notFound`, `rateLimited`, `unauthorized` and `validation` are now the bare `API-400`, `API-409`, `API-403`, `API-404`, `API-429`, `API-401` and `API-422` (no description). `network` was `API-NETWORK: Network error (no response)` and is now `CLIENT-NETWORK: Network error (no response)`. `timeout` was `API-408: Request timed out` and is now `CLIENT-TIMEOUT: The client gave up waiting`.
- The client's own timeout was status 408; it is now status 0 with `CLIENT-TIMEOUT`. Status 408 now only comes from the server, with code `API-408` (new key `ErrorCodes.api.serverTimeout`).
### Removed
- `ErrorCodes.api.server` (`API-5XX: Server error`) and `ErrorCodes.api.unknown` (`API-UNKNOWN: Unexpected API error`).
### Fixed
- A timeout or dropped connection while reading a successful response body is reported as status 0 (`CLIENT-TIMEOUT` or `CLIENT-NETWORK`), not as an invalid response.

## [2.6.0] - 2026-12-24
### Added
- `public/_headers` sends a slashless `Link: rel="canonical"` header for `/` and `/gallery` (both slash forms), and `public/sitemap.xml` plus `Sitemap:` in `public/robots.txt` list the same URLs for crawlers that do not run JS.
- `DropTrailingSlash` (m3 `DropTrailingSlash`, boilerplate/common): place once inside a `BrowserRouter` to redirect `/path/` to `/path` (replace, search and hash kept, repeated slashes collapsed, a no-basename root untouched, `/app/` becomes `/app` under a router `basename`). The landing and gallery site use it. Gallery section on the Page components tab.
- `CanonicalLink` (m3 `CanonicalLink`, boilerplate/common): keeps one `<link rel="canonical">` in head at the current path without trailing slash, search or hash (root stays `/`), updated on route change and basename-aware. `origin` prop, default `window.location.origin`; the site passes `https://m3.khojlabs.com`. Needed because the static host still answers 200 for `/path/`. Gallery section on the Page components tab.

## [2.5.1] - 2026-12-16
### Fixed
- `TruncatedText` and `CompactNumber` tooltips and tap popovers wrap a long unbroken word (`wrap-anywhere` instead of `break-words`).
- `CompactNumber` is `relative`, so its screen-reader span no longer escapes an `overflow-auto` wrapper and causes page-level horizontal scroll.
- `PageHeader` title no longer overflows with a very long unbroken title: the h1 has `min-w-0 wrap-anywhere` and the text is clamped to two lines with `TruncatedText` (full title in the tooltip).
- `ListPage.Skeleton` rows now reuse the real row's `ListItem` and `ListItemText` layout, so they match loaded rows in height instead of being shorter. Real `ListPage` rows get a shared `min-h-15` floor (about 60px) so both agree. New optional `trailing` prop on `ListPage.Skeleton` (default `false`) adds a trailing pill placeholder for rows that end with a badge. `ListPage` props are unchanged.

## [2.5.0] - 2026-12-15
### Added
- `TruncatedText` (m3 `TruncatedText`, `lines` = 1 or n) and `CompactNumber` (m3 `CompactNumber`, `value`): shorten long text and large numbers. The full text or exact value shows in a tooltip on hover and focus, and only when the text is actually cut (measured, rechecked on resize). On touch screens (`hover: none`) a tooltip-styled popover opens on tap instead; it closes on an outside tap, a second tap or Escape, and only one is open at a time. The full value stays available to screen readers. `CompactNumber` uses `formatCompact` with tabular figures. Both, and the format utils, are exported from `src/boilerplate/index.ts`. Gallery sections show phone and desktop widths.
- `format` util (m3 `format`): `formatCompact` (12k, 1.2M, 3.4B; lowercase k, uppercase M, B, T), `formatExact` (cached `Intl.NumberFormat`, empty string for null, undefined and NaN), `formatDuration`, `formatCost` and `truncateMiddle` (keeps both ends, never splits an emoji or surrogate pair), with a gallery section on the Utils tab and vitest coverage.
### Changed
- Visible change for products: `ListPage` shows skeleton rows instead of a `Spinner` while loading, exported as `ListPage.Skeleton`. On reload the previous rows stay visible and interactive, marked `aria-busy` and dimmed, instead of sitting under a scrim.
### Added
- Convention in `docs/conventions.md`: a component that renders data exports its skeleton as a `.Skeleton` sub-part in the same file, and a layout change updates it in the same change.

## [2.4.0] - 2026-12-10
### Added
- Checkable `Card` (m3-card): `checked`, `defaultChecked` and `onCheckedChange` make the card a checkbox (`role="checkbox"`, `aria-checked`, Space/Enter, focus ring). A checked card sinks: no shadow, one tone deeper, primary outline. Clicks on buttons and links inside the card do not toggle it.
- `CardEyebrow`: a label-medium line above the title that leads with a check mark when its card is checked.
### Changed
- `Card` (m3-card) is now raised to level 1 by default. Pass `raised={false}` for the previous plain shadcn look.
- The card's variants moved to `m3-card.variants.ts`, which ships inside the `m3-card` item.
- New m3 icons. The site serves its own `favicon.svg` (follows the OS light/dark theme), `favicon.ico` and `apple-touch-icon.png` instead of the hosted PNG, and the gallery app bar shows the m3 icon in place of the placeholder. The full icon set (light, dark, adaptive) is in `public/icons/`; Chrome and Firefox also get a 32px PNG favicon matching the OS theme, and a web app manifest gives Android home-screen icons, including a maskable one.
- The landing page and gallery share one app bar, with the title centred as "M3: Material v3 Components & Boilerplate" ("M3" on small screens), and a Khoj Labs footer.

## [2.3.1] - 2026-12-10
### Fixed
- The gallery's Page components tab crashed: the ListPage extras demo nested a `MemoryRouter` inside the app's router. The demo now uses the app's router and its row links stay on the section.

## [2.3.0] - 2026-12-09
### Added
- `ListPage` props `error`, `filters`, `getHref`, `subtitle` and `createLabel`. `error` replaces the empty state when there are no rows and shows under the rows otherwise; `getHref` makes each row a link.
- `ListPageFilters`: a labelled, wrapping row for filter controls. `ListPage` wraps `filters` in it.
- `Spinner` `bgOverlay`: a scrim over the nearest positioned parent with the icon kept in view while content scrolls, for stale content being replaced.
- `http.upload(url, form, timeoutMs?)` sends multipart `FormData` (default 1-hour timeout), and requests take a per-request `timeoutMs`. `http` reads an optional `reason` from the error body, exposed as `ApiError.reason` (third constructor argument).
### Changed
- `ListPage` with `isLoading` while rows are on screen now keeps the rows, inert, under a `Spinner bgOverlay`. Before, a plain spinner replaced them. With no rows the plain spinner still shows.

## [2.2.0] - 2026-12-06
### Added
- `useOffsetList` (offset paging state with reset and error handling) and `OffsetPaginator`, in the boilerplate and included in `@m3/all`, with gallery sections.
- `npm test` runs vitest with jsdom; the offset list hook and paginator ship with tests.

## [2.1.1] - 2026-12-04
### Added
- `npm run release -- <patch|minor|major|x.y.z>`: bumps the version, moves `[Unreleased]` in this file under it, commits and tags (never pushes). `--dry-run` shows the result first. The pre-push hook's "Run: pnpm release" now points at something real.

## [2.1.0] - 2026-12-04
### Added
- `create-m3-app.sh`: one command creates a shadcn Vite app and installs `@m3/all` into `src/m3-web`, with the aliases set. Served at `https://m3.khojlabs.com/create-m3-app.sh`.
- Issue template "Request from a product" for what product teams and their agents file against m3-web (`UI-RULES.md` rule 4).

## [2.0.0] - 2026-12-04
### Breaking
- Everything m3 installs lands in one folder, `src/m3-web/`: `ui/`, `boilerplate/`, `lib/utils.ts` and `UI-RULES.md`. Products set `components.json` aliases `ui` to `@/m3-web/ui` and `utils` to `@/m3-web/lib/utils`. The folder is read-only for products; `UI-RULES.md` says so and how to upgrade.
- The package is renamed from `m3` to `m3-web`.
- The gallery moved from `/` to `/gallery`. `/` is now the landing page, and unknown routes redirect to it.
- New apps start from the registry (`npx shadcn create`, then `npx shadcn add @m3/all`) instead of cloning the repo with degit.
### Added
- `@m3/m3-card`: `Card` with a `raised` prop (`raised` or `raised={1}` for level 1, `raised={2}` for level 2) and `CardTitle` at M3 headline-small. It wraps shadcn's Card without editing it, so shadcn updates still flow in. Dark mode shows the raise with a light edge instead of a shadow.
- Tokens for raised cards: `--md-surface-raised` (light: container-lowest, dark: container-high) and the dark-only `--raised-shadow-1` and `--raised-shadow-2`. Apps that already have `@m3/theme` must add it again to get them.
- `@m3/m3-utils` (`cn`) and `@m3/ui-rules` items, both part of `@m3/all`.
- shadcn registry: `npx shadcn add @m3/<item>` installs the theme, any component or any boilerplate piece into another app; `@m3/all` installs everything. Generated by `npm run registry:build`, validated by `npm run check:registry`.
- `@m3/all` is a `registry:theme` item, so adding it alone applies the colors.
- `--motion-stagger` theme token (Speed Dial uses it).
- Landing page at `/`: what m3-web is, install steps, and a catalog of every item, read from the generated `public/catalog.json`.
- `public/llms.txt` and `public/llms-full.txt`, generated from source for LLM and agent users. Every registry item has a use-when line and a gallery example, enforced by `check:registry`.
- Each gallery section shows its `npx shadcn add` install line.
### Changed
- Imports go through `@/`: `cn` from `@/lib/utils`, no `../` in `src/boilerplate` (ESLint-enforced).
- Lint enforces a 120-column line limit and 100-line files; large gallery and component files are split to fit.
- GitHub links point at `khoj-labs/m3-web`.
- README restructured: install as steps, theme and boilerplate config point to the docs, getting started moved under Development.

## [1.3.0] - 2026-11-17
### Changed
- Assets move to Cloudinary.

## [1.2.0] - 2026-11-13
### Added
Chores: Added githooks

## [1.1.0] - 2026-11-13
### Added
Gallery header

## [1.0.0] - 2026-11-13
### Added
- First stable release. The public API is now covered by SemVer.

Pre-1.0 history lives in git.