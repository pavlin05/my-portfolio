# Pablo Munoz – Portfolio

Personal portfolio of Pablo Munoz, Full Stack Developer. Live at [pablo-munoz.com](https://www.pablo-munoz.com).

It also hosts the legal pages of **Animio**, my pet-care app on the App Store and Google Play:

- `/animio/privacy` – privacy policy
- `/animio/delete-account` – account deletion
- `/animio/reset-password` – password reset (Supabase)

## Stack

React 19, TypeScript, Vite, Tailwind CSS v4, i18next (Italian, English, Spanish), Bun.

## Getting started

```bash
bun install
bun run dev        # dev server on http://localhost:5173
```

The password-reset page needs a `.env` file:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

## Scripts

| Command             | What it does                    |
| ------------------- | ------------------------------- |
| `bun run dev`       | Start the dev server            |
| `bun run build`     | Production build to `dist/`, with prerendered pages |
| `bun run preview`   | Serve the production build      |
| `bun run lint`      | Check the code with ESLint      |
| `bun run lint:fix`  | Fix lint and formatting issues  |
| `bun run typecheck` | Check types with TypeScript     |
| `bun run test`      | Run the tests (Vitest)          |

## Where things are

- `src/views/` – one folder per section (Home, AboutMe, Skills, Projects, Contact) and the Animio pages
- `src/config/site.ts` – name, email and links, used everywhere on the site
- `src/locales/{it,en,es}.json` – all texts; update all three languages together
- `public/images/` – images, in WebP

Pushes and pull requests run lint, type check, tests and build on GitHub Actions (`.github/workflows/ci.yml`). Dependabot opens a weekly pull request with dependency updates. Before each commit, a git hook (lefthook) fixes lint and formatting on the staged files.
