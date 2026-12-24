# AGENTS.md

Instructions for AI coding assistants (Claude Code, Cursor, Copilot, Codex, ...) working in this repo. People: see [README.md](README.md).

m3 is Material Design 3 components for React: the shadcn/ui components (on Base UI) restyled with M3 tokens, 11 hand-built extras, and an application boilerplate. It is also a shadcn registry: other apps install any piece with `npx shadcn add @m3/<item>`. React 19, TypeScript 7, Vite 8, Tailwind CSS v4. All colors, radii, fonts and motion come from **one file**, `src/theme.css`.

If the user asks about the repo as a whole ("tldr this", "tell me everything", "what is this?") and no file is in focus, follow [docs/tour.md](docs/tour.md).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Dev server (runs `registry:build` first, for `public/catalog.json`). `/` is the landing page; `/gallery` is the visual reference: tabs for Components, Page components and Utils. |
| `npm run lint` / `npm run lint:fix` | oxlint + ESLint (ordering rules); `lint:fix` sorts imports |
| `npm run typecheck` / `npm run build` | `tsc --noEmit` / typecheck + production build |
| `npm run check:gallery` | Every component and boilerplate util must have a gallery section |
| `npm run check:theme` | Validates `src/theme.css` and `src/themes/*.css` |
| `npm run check:registry` | Every component and boilerplate import resolves to a registry item |
| `npm run registry:build` | Writes `public/r/*.json` (also runs inside `npm run build`) |

**Done means** all six of lint, typecheck, build, `check:gallery`, `check:theme` and `check:registry` pass. No test runner; verify UI in the browser at `/gallery`.

## Where things live

```
src/theme.css            the active theme (the only place visual values are defined)
src/themes/*.css         alternative themes; inactive until copied over theme.css
src/index.css            maps theme variables to Tailwind utilities (bg-md-*, shadow-elevation-*, ease-*)
src/components/ui/       all components (shadcn-generated + 11 hand-built)
src/boilerplate/         common, layouts, pages, utils (logger, analytics, http, ...), gallery sections
src/gallery/             /gallery page; one <Section name="<file name>"> per component
scripts/build-registry.mjs  generates the shadcn registry from the folders above (never hand-edit registry.json or public/r)
```

## Rules that matter most

- Never hard-code colors, radii, font names, easing or durations. Use tokens: `bg-md-primary-container`, `text-md-on-surface`, `rounded-xl`, `shadow-elevation-2`, `ease-emphasized`.
- To change the look, change `src/theme.css`; never edit the shadcn variables (`--primary`, `--background`, ...), which derive from `--md-*`. Read [docs/theming.md](docs/theming.md) first.
- Dark mode is the system preference. No `.dark` class, no toggle.
- Do not hand-edit shadcn-generated files (`cliGenerated` in `eslint.config.js`); restyle through the theme.
- Every component or util needs a gallery section (`check:gallery` enforces it). No `console` outside `utils/logger.ts`; use `Logger`.
- Imports use the `@/` alias: `cn` from `@/lib/utils` (never the bare `cn` package), and no `../` in `src/boilerplate`. The registry depends on it; ESLint enforces it.
- Every change to `main`, releases included, goes through a pull request; never push to `main` directly. See [docs/GH-PRACTICES.md](docs/GH-PRACTICES.md).
- Do not "fix" the `typescript` alias to TS 6 or the ESLint v9 pin in `package.json`.

More detail, before you change code: [docs/conventions.md](docs/conventions.md) (component and boilerplate rules, code style, tooling gotchas, common tasks) and [docs/theming.md](docs/theming.md) (theme spec and recipe).
