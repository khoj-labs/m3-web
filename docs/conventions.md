# Conventions and tasks

Rules for working in the m3 codebase, for people and assistants. The short, always-on version is in [AGENTS.md](../AGENTS.md); theming is in [theming.md](theming.md).

**Done means** lint, typecheck, build, `check:gallery`, `check:theme` and `check:registry` all pass. There is no test runner; verify UI changes in the browser at `/gallery`.

## Components

- shadcn-generated files are overwritten by the CLI. Do not hand-edit them. To restyle, use the theme. They are listed in the `cliGenerated` array in `eslint.config.js`.
- Add a shadcn component with `npx shadcn@latest add <name>`, then add its file name to `cliGenerated`.
- The 12 hand-built components (Rating, Transfer List, FAB, List, Typography, Backdrop, App Bar, Paper, Bottom Navigation, Speed Dial, Stepper, Card with raised: `m3-card`) follow the shadcn conventions: `cva` variants, `data-slot` attributes, Base UI primitives, tokens only. Copy an existing one when adding another.
- Every file in `src/components/ui` needs a `<Section name="<file name>">` in `src/gallery` showing all variants and states. `npm run check:gallery` enforces it.

## Radix and Base UI

Every component is on Base UI; `radix-ui` is no longer a dependency. Two things to know:

- `components.json` uses the `base-nova` style, so `npx shadcn@latest add <name>` generates a Base UI component.
- Base UI uses a `render` prop where Radix uses `asChild`, and `useRender` instead of `Slot`.

## Boilerplate (`src/boilerplate`)

- Every component or util there needs a `<Section name="<FileName>">` in `src/boilerplate/gallery/{ComponentSections,PageSections,UtilSections}.tsx`, with a playground and a `<Snippet code={...} />`. Export it from `src/boilerplate/index.ts`.
- All logging goes through `Logger` (`utils/logger.ts`). That file is the only place allowed to call `console` (`no-console` is a lint error elsewhere).
- Throw `ApiError` for HTTP failures; add error codes to `ErrorCodes` in `utils/errorCodes.ts`. A server code is the body's `code`, or `API-<status>` when it has none. No response is status 0: `CLIENT-NETWORK`, or `CLIENT-TIMEOUT` for the client's own timeout. Only the server sends 408.
- react-router v7 forbids nested routers. A demo that needs its own router goes in `EmbedRoutes.tsx` and is shown in an `<iframe>`.
- No MUI, Emotion or Auth0. `PrivateRoute` is auth-agnostic on purpose.
- **A component that renders data exports its loading skeleton as a sub-part in the same file**: `Foo.Skeleton` (for example `ListPage.Skeleton`), built on `ui/skeleton` and shaped like the content it replaces, never a page-wide spinner. A layout change to the component updates its skeleton in the same change. When data reloads, keep the current content visible and mark it busy (`aria-busy`) instead of covering it. See UI-GUIDE, Data states.
- Import across folders with `@/boilerplate/...`, never `../` (ESLint error). Sibling `./` imports are fine.

### Configuring the boilerplate

| To change | Use |
| --- | --- |
| API base URL | `VITE_API_HOST` (see `.env.example`) and `configureHttp({ baseUrl, getToken, timeoutMs })` |
| Analytics provider | `configureAnalytics({ adapters: [yourAdapter] })`; an adapter is five methods (`init`, `identify`, `pageView`, `reset`, `track`) |
| Error handling | `<ErrorBoundary fallback onError homeHref supportEmail>`; add your own groups to `ErrorCodes`; `http` throws `ApiError` (use `errorCodeFromStatus` to map a status to a code) |
| Logging | `Logger.error(code, details)` (also `info`, `warn`); `setLogUserId(id)` attributes later logs to a user; `onLog(listener)` forwards every entry to your own sink (Sentry, Datadog, ...) |
| Storage | Keys live in `CacheKeys`; read and write through `save`, `retrieve`, `saveJson`, `retrieveJson` and `remove` |
| Navigation | Pass `NavItem[]` to `<AppShell nav userMenu />` |
| Auth | `<PrivateRoute isAuthenticated isLoading redirectTo />` is auth-agnostic; bring your own provider |

## Registry

m3 is a shadcn registry. `scripts/build-registry.mjs` generates it; nothing about it is written by hand.

- **Items are discovered.** Every hand-built file in `src/components/ui` and every file in `src/boilerplate/{common,config,layouts,pages,utils}` is an item, named in kebab-case after the file (`AppShell.tsx` becomes `app-shell`). A `.types.ts` or `.variants.ts` file ships inside the item it is named after. The gallery is never shipped.
- **Dependencies are read from imports.** Packages become npm dependencies, shadcn-generated components become shadcn dependencies, other m3 files become `@m3/...` dependencies, and `import.meta.env.VITE_*` becomes an env var (value from `.env.example`).
- **The theme item is read from `src/theme.css` and `src/index.css`.** Consumers get the dark values under `.dark` (so their toggle works); this repo keeps the media query.
- **`@m3/all` is a `registry:theme` item** that depends on the theme and every other item, so `npx shadcn add @m3/all` alone replaces the app's colors. Other items need `@m3/theme` first in the first `add`.
- **Everything installs into `src/m3-web/`** in the consumer's project: `ui/` (via the `components.json` aliases), `boilerplate/`, `lib/utils.ts` (`m3-utils`) and `UI-RULES.md` (`ui-rules`). The shadcn CLI does not rewrite m3's imports, so `build-registry.mjs` rewrites `@/components/ui/`, `@/lib/utils` and `@/boilerplate/` to `@/m3-web/...` in the built items. The theme is the exception: its tokens are written into the consumer's stylesheet.
- **Every item starts with a use-when line.** Line 1 of the item's main file (the one it is named after, not its `.types`/`.variants` helper) is `/** <What it is>. Use when <situation>. */`, before the imports, at most 120 characters. `check:registry` fails without it.
- **Every item has an example.** Its gallery `<Section name="<file name>">` holds a ``<Snippet code={`...`} />`` with typical usage, real import paths and the real props; the first static snippet in the section is the example. `check:registry` fails without it.
- **`catalog.json` powers `/` and the gallery install lines.** `registry-docs.mjs` writes `public/catalog.json` next to llms.txt; the landing page (`src/landing/`) fetches it at runtime, each gallery section shows its install line from it, and llms.txt is rendered from the same data, so none of the three can drift.
- `npm run check:registry` fails if an m3 file imports something that is not an item. `npm run build` writes `public/r/*.json`, so the deploy serves them at `https://m3.khojlabs.com/r/<item>.json`. It also writes `public/llms.txt` (orientation and a catalog with one use-when line per item) and `public/llms-full.txt` (plus each item's exports, verbatim props and type blocks, cva variants and example) via `scripts/registry-docs.mjs`; both are gitignored and never edited by hand.
- To test an install locally: `M3_REGISTRY_URL=http://localhost:4199/r npm run registry:build`, serve `public/` on that port, then in a blank `npx shadcn init -b base` app run `npx shadcn add http://localhost:4199/r/theme.json http://localhost:4199/r/<item>.json`.

## Code style (ESLint-enforced on hand-written files)

- Type and prop members: required first, then optional, each group alphabetical (case-insensitive).
- Imports: libraries, then `@/` imports, then parent (`../`), then sibling (`./`); alphabetical within each group; no blank lines between imports. `npm run lint:fix` sorts them.
- `erasableSyntaxOnly` is on: no `enum`, no constructor parameter properties. Use `as const` objects.
- `cn` comes from `@/lib/utils`, never the bare `cn` package (ESLint error outside `src/lib/utils.ts`). shadcn-generated files are exempt.

## Tooling gotchas

- `typescript` in `package.json` is an alias for the TS 6 API (typescript-eslint needs it); `@typescript/native` provides the TS 7 `tsc`. Do not "fix" this.
- ESLint is pinned to v9 because `eslint-plugin-react` does not support v10.

## Releasing

Add entries under `## [Unreleased]` in `CHANGELOG.md` as you work. Name the branch `<type>/<short-name>`: `fix/` is a patch, `feat/` a minor, `major/` a major, and `chore/`, `docs/`, `refactor/`, `test/` make no release. As the last commit on a `fix/`, `feat/` or `major/` branch, run `npm run release` (preview with `npm run release -- --dry-run`; an explicit `patch`, `minor`, `major` or `x.y.z` overrides the branch). It needs a clean tree, moves the entries under the new version, bumps `package.json` and the lockfile, runs `check:registry` and commits `Release x.y.z`. It does not tag or push: when the PR merges, CI (`tag-release.yml`) tags `main` with `vx.y.z` if that version has no tag yet. If another PR released the same version first, rebase, drop your `Release` commit and rerun.

## Common tasks

- **New theme:** follow [theming.md](theming.md) ("Create a theme"), then `npm run check:theme -- src/themes/<name>.css`. It appears in the gallery's "Preview" section automatically.
- **Apply a theme:** copy `src/themes/<name>.css` over `src/theme.css` (the bundled themes are `violet.css`, the default, and `ocean.css`), then run `npm run check:theme` and `npm run build`.
- **New component or util:** follow the rules above, then run all six "done" commands. It joins the registry automatically.
