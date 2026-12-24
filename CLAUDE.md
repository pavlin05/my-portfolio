# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev        # start dev server (Vite)
bun run build      # production build to dist/, then prerender (see below)
bun run preview    # preview production build
bun run lint       # ESLint check
bun run lint:fix   # ESLint with auto-fix
bun run typecheck  # tsc --noEmit
bun run test       # Vitest, once (test:watch to keep it running)
```

Tests use Vitest and sit next to the code (`*.test.ts`, `*.test.tsx`): `src/locales/locales.test.ts` checks that it/en/es have the same keys, `src/hooks/useTypewriter.test.ts` the typing animation, `src/views/Admin/Admin.test.tsx` who gets into the admin area, `src/views/Admin/Dashboard.test.tsx` its data (errors, refresh, search, pages), `scripts/csp.test.ts` that the CSP hash in `customHttp.yml` matches the inline script of `index.html`. DOM tests use `// @vitest-environment happy-dom` (jsdom does not run under Bun).

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every push and PR. Dependabot (`.github/dependabot.yml`) opens a weekly PR on `development` with all minor/patch updates; majors come as separate PRs.

A lefthook pre-commit hook (`lefthook.yml`, installed by `bun install` via the `prepare` script) runs `eslint --fix` on staged `src` files and re-stages them.

## Architecture

Single-page portfolio for Pablo Munoz, built with **React 19 + TypeScript + Vite + Tailwind CSS v4 + Bun**.

### Routing

Three route groups in `src/App.tsx`:

- `/`, `/en`, `/es` — the single-page portfolio (`views/Portfolio`) in Italian, English and Spanish: the URL sets the language (`src/lib/lang.ts`), the language switcher moves between them, and the inline script in `index.html` sends a person opening `/` with a saved or browser language en/es to `/en` or `/es` (crawlers are not redirected). All sections are stacked vertically; navigation uses plain `#id` links with native smooth scrolling (`scroll-behavior` and `scroll-padding-top` in `src/index.css`); `hooks/useActiveSection.ts` highlights the current section in the navbar. Section IDs: (`home`, `aboutMe`, `skills`, `projects`, `contact`)
  - `src/views/Services` exists but is a placeholder (hardcoded text, no translations). It is commented out in `App.tsx` and not in the navbar.
- `/animio/*` (except `admin`) — standalone pages for the Animio mobile app (privacy policy, delete account, password reset), inside `SimpleLayout` (small header with a link back to the site, language switch and theme toggle, plus footer). Unknown paths render `views/NotFound` in the same layout. The Animio pages are lazy-loaded (`React.lazy`), so Supabase is only downloaded on those pages.
- `/animio/admin/*` — private dashboard with Animio's data, for the owner only (`views/Admin`, lazy-loaded, Italian only, no translation keys). Not linked anywhere, `noindex` (meta tag and `X-Robots-Tag` in `customHttp.yml`), not in the sitemap.

### Admin area

- Sign-in: Supabase Auth email + password, then a TOTP code (set up with a QR code the first time). `views/Admin/adminAuth.ts` picks the screen; it is not the protection.
- The protection is in the database: the `admin_*` SQL functions check the `admin` role (`auth.users.raw_app_meta_data`) and the second factor (`aal2`). They live in the `animio-app` repo (`supabase/migrations/*_admin_dashboard.sql`); change them there with a new migration. Never use the `service_role` key here.
- `views/Admin/Dashboard.tsx` has four tabs (Panoramica, Installazioni, Contenuti, Utenti), each loading its data when opened. `adminApi.ts` has one typed function per SQL function: keep it in step with the migration. `useAdminData.ts` loads, refreshes and ignores late answers (no TanStack Query); on error `42501` the access is checked again.
- `UserPage.tsx` (`/animio/admin/users/:userId`, opened from the list) shows one user with pets, visits and medications, for support only. `admin_user_detail` records each call in the `admin_access_log` table (the privacy policy says so) and must never return note texts, medication notes or microchips. Pet photos come from the public `pets-bucket` (`avatar/<pet id>.jpg`). The dashboard stays mounted but hidden behind it, so Back finds the list as it was.
- `UsersTab.tsx` sorts and filters from the column headers (`ColumnMenu.tsx`); the work is done by `admin_users` in the database, because the list is paged. A new filter needs a parameter there too.
- Species, visit type, sex and frequency names in `labels.ts` are copied from the app's Italian translations.
- Only app 2.1.0 or later writes `app_installations`. All its rows are counted (not the admin's); users without rows are shown as "Non identificato".
- Recharts (about 100 KB) is loaded only with the dashboard. `components/shadcn/chart.tsx` has no colour options (they need a `<style>` tag): give the colour to the mark, e.g. `fill="var(--link)"`.
- Outside the user page show only counts and account metadata (email, provider, dates, phone), never pet names, note texts, medication names or microchips.
- `src/lib/supabaseAdmin.ts` is a separate client whose session lives in `sessionStorage`. Sign out with `scope: 'local'`, or the user is signed out of the Animio app too.

### Prerendering

`bun run build` runs `vite build`, then `vite build --ssr src/entry-server.tsx --outDir dist-server`, then `scripts/prerender.ts` (Bun). It renders `/`, `/en`, `/es` (each in its language) and `/animio/privacy`, `/animio/delete-account` (Italian) with React's `prerender` into `dist/**/index.html`, sets each page's `<html lang>`, `<title>`, description, canonical, `og:*` and (portfolio) `hreflang` links, and deletes `dist-server`. Descriptions live in `meta.*` in the translation files.

- `src/main.tsx` hydrates (`hydrateRoot`) the prerendered HTML when it belongs to the path and is in the starting language; otherwise (other language, SPA fallback, dev) it uses `createRoot`.
- So the first render must match the server one: no `window`, `document` or `localStorage` during render (effects are fine). `useTheme` reads the saved theme with `useSyncExternalStore` (null on the server).
- The prerendered HTML must be plain: `entry-server.tsx` raises `progressiveChunkSize`, and `prerender.ts` fails the build if React's inline scripts appear (the CSP would block them).
- `dist/index.html` is also the SPA fallback for every other path: `<html data-route>` tells the inline script in `index.html` to hide prerendered HTML that belongs to another path.
- `App.tsx` exports `AppRoutes` (routes without a router) for `entry-server.tsx`; `App` wraps it in `BrowserRouter`.
- Amplify must serve each prerendered page at its URL (rewrites `/en`, `/es`, `/animio/privacy`, `/animio/delete-account` to their `index.html`, before the SPA rule); without them every path gets `/index.html` and the pages still work, rendered on the client.

### Security headers

`customHttp.yml` (repository root) sets the response headers on Amplify at each deploy: HSTS, nosniff, Referrer-Policy, frame blocking, Permissions-Policy, a Content-Security-Policy, and a one-year cache for `/assets/*` (file names carry a content hash).

- The CSP allows only the site's own files plus the inline script of `index.html` by its SHA-256 hash. That script stays on one line (same hash with CRLF or LF); after changing it, update the hash (`scripts/csp.test.ts` fails and prints the new one).
- A new external service (fonts, analytics, API) needs its domain in the CSP, or the browser blocks it.

### Animio legal pages

Animio is the owner's pet-care app (Expo / React Native + Supabase), published on the App Store and Google Play. `/animio/privacy` and `/animio/delete-account` are its **official** privacy policy and account-deletion pages: the app and both store listings link to them.

- Texts live in `animio.privacy` and `animio.deleteAccount` in all three translation files (`src/locales/*.json`); keep it/en/es in sync and update `animio.privacy.lastUpdatedDate` on every change.
- The texts must match what the app actually collects (check the Animio app code) and the store declarations (Google Play Data safety, App Store privacy labels). A mismatch can get the app rejected and breaks GDPR disclosure.
- Do not add facts that are not confirmed by the app code or the providers' own policies.

### Directory structure

```
src/
  views/           # page-level components, one folder per section
  components/
    Navbar/        # sticky nav with dark mode toggle, language switcher, mobile/tablet drawer (below lg)
    shadcn/        # shadcn/ui components (Button, Card, Badge, Chart, DropdownMenu, Input, Label, Skeleton, Table, Tabs)
    LanguageSwitcher/ ThemeToggle/ # used by Navbar and SimpleLayout
    BackToTop/     # round "back to top" button on the portfolio page
    SkipLink/      # "skip to content" link for keyboard users (targets #main-content)
    Logo/          # the "P" mark next to the name
    Footer/        # footer with copyright, Animio privacy link, GitHub and LinkedIn
    SimpleLayout/  # layout for standalone pages (Animio, 404)
    Ui/Typography/ # variant-based Typography component (cva)
    Section/       # Section (fades in on first scroll into view) + SectionSeparator (short bar under titles)
  config/
    site.ts        # name, email, social and store links: the only place to change them
  hooks/
    useTheme.ts    # theme preference system/light/dark (only light/dark are saved); index.html applies it before paint
    useTypewriter.ts # typing animation used in Home
    useQueryLang.ts # syncs i18next language from ?lang= query param
  lib/
    supabase.ts    # Supabase client (used by Animio reset-password flow)
    supabaseAdmin.ts # Supabase client of the admin area, with its own session
  i18n.ts          # i18next setup
  locales/{it,en,es}.json  # all UI strings, bundled with the code
public/
  images/          # static images served at /images/* (WebP; og-image.jpg for link previews)
  sitemap.xml, robots.txt
```

### Styling conventions

- Tailwind CSS v4 (via `@tailwindcss/vite` plugin — no `tailwind.config.js`)
- **Theme**: the colours of the whole site are CSS variables in `src/index.css` (`:root` light, `.dark` dark), with shadcn's names plus `link` and `heading`. Use the classes (`bg-background`, `bg-muted`, `text-link`, `border-border`), not `bg-white dark:bg-gray-900` pairs
- **shadcn/ui** components are the **Base UI** ones (`@base-ui/react`, style `base-nova` in `components.json`), not Radix: no `asChild`, use `render={<article />}`. They live in `src/components/shadcn` (not `components/ui`: on Windows it is the same folder as `components/Ui`). Add one with `bunx --bun shadcn@latest add <name>`, then: check that it did not touch `src/index.css`, add missing packages, replace `lucide-react` icons with `react-icons/lu`, run `bun run lint:fix`. `button` and `card` are adapted to the site (sizes, `outlinePrimary`, `render` on Card): do not overwrite them
- A link that looks like a button is an `<a>`/`<Link>` with `className={buttonVariants({ ... })}`, never `Button` (it would get `role="button"`)
- The CSP blocks `<style>` tags. In Base UI, ScrollArea and Select add one: wrap them in `<CSPProvider disableStyleElements>`. Test a new component on a build served with the CSP; the dev server has none
- `cva` (`class-variance-authority`) for component variants and `cn` (`import { cn } from 'cn'`) to merge classes
- The language menu (`LanguageSwitcher/LanguageMenu.tsx`) is loaded on first use, to keep the menu code (about 40 KB) out of the home
- Fonts: Inter (body, `font-sans`) and Space Grotesk (headings, `font-display`), self-hosted via `@fontsource-variable/*` imported in `src/main.tsx` and set in `@theme` in `src/index.css`
- Dark mode uses the `class` strategy — controlled entirely by `useTheme`
- Path alias `@` → `./src` (configured in `vite.config.mts`)

### Internationalisation

- Languages: `it` (default/fallback), `en`, `es`. On the portfolio the URL sets it (`/`, `/en`, `/es`); elsewhere the detection order is `?lang=` query, saved choice (localStorage), browser
- Translations are imported in `src/i18n.ts` from `src/locales/{lang}.json` (no HTTP request)
- Page titles: React 19 `<title>` inside the page component (see `views/Animio/*`, `views/NotFound`); the home uses the `<title>` in `index.html`
- Use the `useTranslation` hook and `t('key')` in components
- To add a string, update all three translation files

### Environment variables

Required in `.env` (Vite prefix `VITE_`):

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

### Code style

ESLint + Prettier enforced: **single quotes, no semicolons**, `endOfLine: auto` (the repo uses CRLF on Windows via `core.autocrlf`). Run `bun run lint:fix` before committing.

### Adding a new portfolio section

1. Create `src/views/MySectionName/MySectionName.tsx` (and an `index.tsx` re-export if needed)
2. Wrap content with `<Section id="mySectionName">` from `src/components/Section/Section.tsx`
3. Add the section ID to the `navItems` array in `src/components/Navbar/NavBar.tsx`
4. Render the component inside `<main>` in `src/App.tsx`
5. Add translation keys to all three `src/locales/*.json` files