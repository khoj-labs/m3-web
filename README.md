# m3-web

Material Design 3 components for React. [m3.khojlabs.com](https://m3.khojlabs.com)

<img width="250" height="150" alt="" src="https://github.com/user-attachments/assets/93bc64d6-3211-4a81-a95b-2c89c6c6e870" />

## What
1. m3 takes the 32 shadcn/ui components that map to Material UI's core set
2. adds the 12 that shadcn doesn't ship (Rating, Transfer List, FAB, List, Typography, Backdrop, App Bar, Paper, Bottom Navigation, Speed Dial, Stepper, and Card with raised)
3. restyles all of them with M3 design tokens: tonal surface colors, pill and large radii, and a shared motion curve. Dark mode follows the system preference.
4. Adds every color, radius, font and easing value in **one file**, `src/theme.css`; you can change the look of the whole library by replacing that file.
5. Adds application boilerplate (`src/boilerplate`) from react-gold-tsx - page header, list page, empty and 404 pages, app shell with collapsible side nav, route guard, alerts, error boundary, and utilities: logger, analytics facade, HTTP client, localStorage cache and keys, API error codes

## Use m3 in your own app

**Quick start:** `curl -fsSL https://m3.khojlabs.com/create-m3-app.sh | sh -s my-app` creates the app and does steps 1 to 3 below. To read the script first, open [create-m3-app.sh](https://m3.khojlabs.com/create-m3-app.sh).

m3 is a shadcn registry: the shadcn CLI copies its files into your app, and running the same command again pulls fixes.

1. **Create an app** (skip if you already have a shadcn app on Base UI):
   ```sh
   npx shadcn create -t vite -b base -p nova -n my-app
   ```
2. **Add the registry** to `components.json`, and point the `ui` and `utils` aliases into m3's folder so everything installs there:
   ```json
   "aliases": { "ui": "@/m3-web/ui", "utils": "@/m3-web/lib/utils" },
   "registries": { "@m3": "https://m3.khojlabs.com/r/{name}.json" }
   ```
3. **Install everything** (theme, components and boilerplate):
   ```sh
   npx shadcn add @m3/all
   ```
   Or only some pieces, with the theme first the first time (the CLI only replaces your existing colors when the first item is a theme):
   ```sh
   npx shadcn add @m3/theme @m3/fab @m3/http @m3/app-shell
   ```
4. **Get updates** by running `npx shadcn add @m3/all --overwrite` on a clean branch. `src/m3-web/UI-RULES.md` has the full upgrade steps.

Everything lands in `src/m3-web/`, which is read-only for the product: build on top of it, don't edit it (see `src/m3-web/UI-RULES.md`). Each item brings what it needs: `@m3/http` brings the logger, cache and error codes; `@m3/app-shell` brings the header, side nav and `react-router-dom`. Dark mode uses the `.dark` class, so your theme toggle keeps working. The gallery is not installed; it lives at [m3.khojlabs.com/gallery](https://m3.khojlabs.com/gallery).

**Using an AI assistant?** Point it at [`https://m3.khojlabs.com/llms.txt`](https://m3.khojlabs.com/llms.txt), an index with one use-when line per item, or at [`llms-full.txt`](https://m3.khojlabs.com/llms-full.txt), which adds each item's exports, props and an example.

## Customize

### Theme

Ask your AI assistant to read [`docs/theming.md`](docs/theming.md) and make you a theme. Tell it your brand colors, mood, typeface and corner style.

### Boilerplate

API host, analytics, logging, errors, storage, navigation and auth are each set with one config call or prop. See [Configuring the boilerplate](docs/conventions.md#configuring-the-boilerplate), or point your assistant at [`llms-full.txt`](https://m3.khojlabs.com/llms-full.txt).

## Development

To work on m3-web itself:

```sh
npm install
npm run dev
```

Then open `/gallery` to see every component and boilerplate piece in every state. `/` is the landing page.

`make check` runs the typecheck, lint, test, gallery, theme and registry checks. It does not run `npm run build`.

Commands and the six checks that must pass are in [`AGENTS.md`](AGENTS.md); code style and tooling gotchas are in [`docs/conventions.md`](docs/conventions.md).

## License

Apache License 2.0. See [LICENSE](LICENSE).

## Credits

m3 stands on the work of others. Thank you to all of the following.

**Design and source projects**

| Project | How it's used |
| --- | --- |
| [Material Design 3](https://m3.material.io) by Google | The design language and token system m3 implements. m3 is an independent project, not affiliated with or endorsed by Google. |
| [shadcn/ui](https://github.com/shadcn-ui/ui) by shadcn (MIT) | The component model, CLI and the 32 base components |
| [react-gold-tsx](https://github.com/Midnight-Coder/react-gold-tsx) by Midnight-Coder | Source of the boilerplate components, logger, analytics, error and HTTP utilities, rebuilt here on shadcn |

**Libraries**

| Library | License | Used for |
| --- | --- | --- |
| [Base UI](https://github.com/mui/base-ui) (`@base-ui/react`) | MIT | Accessible primitives behind every component |
| [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) | MIT | Styling |
| [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css) | MIT | Enter/exit animation utilities |
| [class-variance-authority](https://github.com/joe-bell/cva) | Apache-2.0 | Component variants |
| [cn](https://github.com/shadcn-ui/cn) | MIT | Class name merging |
| [Lucide](https://github.com/lucide-icons/lucide) (`lucide-react`) | ISC | Icons |
| [Sonner](https://github.com/emilkowalski/sonner) by Emil Kowalski | MIT | Toasts |
| [next-themes](https://github.com/pacocoursey/next-themes) | MIT | Theme integration for Sonner |
| [React](https://github.com/react/react) and [React Router](https://github.com/remix-run/react-router) | MIT | UI and routing |
| [Vite](https://github.com/vitejs/vite) | MIT | Dev server and build |
| [TypeScript](https://github.com/microsoft/TypeScript) | Apache-2.0 | Types |
| [ESLint](https://github.com/eslint/eslint), [typescript-eslint](https://github.com/typescript-eslint/typescript-eslint), [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x), [oxlint](https://github.com/oxc-project/oxc) | MIT | Linting |

**Fonts** (via [Fontsource](https://github.com/fontsource/font-files), SIL Open Font License 1.1)

- [Geist](https://github.com/vercel/geist-font) by Vercel
- [Fraunces](https://github.com/undercasetype/Fraunces) by Undercase Type
