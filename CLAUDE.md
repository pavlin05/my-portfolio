# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
bun run dev        # start dev server (Vite)
bun run build      # production build to dist/
bun run preview    # preview production build
bun run lint       # ESLint check
bun run lint:fix   # ESLint with auto-fix
bun run typecheck  # tsc --noEmit
bun run test       # Vitest, once (test:watch to keep it running)
```

Tests use Vitest and sit next to the code (`*.test.ts`): `src/locales/locales.test.ts` checks that it/en/es have the same keys, `src/hooks/useTypewriter.test.ts` the typing animation. DOM tests use `// @vitest-environment happy-dom` (jsdom does not run under Bun).

GitHub Actions (`.github/workflows/ci.yml`) runs lint, typecheck, tests and build on every push and PR. Dependabot (`.github/dependabot.yml`) opens a weekly PR on `development` with all minor/patch updates; majors come as separate PRs.

A lefthook pre-commit hook (`lefthook.yml`, installed by `bun install` via the `prepare` script) runs `eslint --fix` on staged `src` files and re-stages them.

## Architecture

Single-page portfolio for Pablo Munoz, built with **React 19 + TypeScript + Vite + Tailwind CSS v4 + Bun**.

### Routing

Two route groups in `src/App.tsx`:

- `/` — single-page portfolio with all sections stacked vertically; navigation uses plain `#id` links with native smooth scrolling (`scroll-behavior` and `scroll-padding-top` in `src/index.css`); `hooks/useActiveSection.ts` highlights the current section in the navbar. Section IDs: (`home`, `aboutMe`, `skills`, `projects`, `contact`)
  - `src/views/Services` exists but is a placeholder (hardcoded text, no translations). It is commented out in `App.tsx` and not in the navbar.
- `/animio/*` — standalone pages for the Animio mobile app (privacy policy, delete account, password reset), inside `SimpleLayout` (small header with a link back to the site, plus footer). Unknown paths render `views/NotFound` in the same layout. The Animio pages are lazy-loaded (`React.lazy`), so Supabase is only downloaded on those pages.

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
    Footer/        # footer with copyright, Animio privacy link, GitHub and LinkedIn
    SimpleLayout/  # layout for standalone pages (Animio, 404)
    Ui/Typography/ # variant-based Typography component (tailwind-variants)
    Section/       # Section + SectionSeparator layout primitives
  config/
    site.ts        # name, email, social and store links: the only place to change them
  hooks/
    useTheme.ts    # dark/light toggle: saved choice, else system setting; index.html applies it before paint
    useTypewriter.ts # typing animation used in Home
    useQueryLang.ts # syncs i18next language from ?lang= query param
  lib/
    supabase.ts    # Supabase client (used by Animio reset-password flow)
  i18n.ts          # i18next setup
  locales/{it,en,es}.json  # all UI strings, bundled with the code
public/
  images/          # static images served at /images/* (WebP; og-image.jpg for link previews)
  sitemap.xml, robots.txt
```

### Styling conventions

- Tailwind CSS v4 (via `@tailwindcss/vite` plugin — no `tailwind.config.js`)
- `tailwind-variants` (`tv()`) for component variants; `tailwind-merge` (`twMerge`) for ad-hoc class overriding
- Dark mode uses the `class` strategy — controlled entirely by `useTheme`
- Path alias `@` → `./src` (configured in `vite.config.mts`)

### Internationalisation

- Languages: `it` (default/fallback), `en`, `es`. Detection order: `?lang=` query, saved choice (localStorage), browser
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