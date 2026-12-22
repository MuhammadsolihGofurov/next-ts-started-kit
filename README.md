# Next.js + TypeScript CRM Starter Kit

**English** · [O'zbekcha](./README.uz.md)

> 📘 **New to the project? Start with the [step-by-step Usage Guide](./docs/GUIDE.md).** It walks you
> through building a complete page from scratch.

A production-ready template for large CRM / admin frontends. Goals: **fast loading, small bundle,
secure auth, support for older browsers, easy to extend.** Every layer ships with one complete,
working example.

**Next 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 3 · next-intl · SWR ·
Zustand · zod · react-hook-form · Biome · Vitest · Playwright · lefthook · GitLab CI**

- **Secure auth.** httpOnly cookie plus a BFF proxy. The token is never exposed to JavaScript,
  `localStorage`, the URL or the console.
- **Older browsers.** Supports Chrome/Edge 109+ (the last versions on Windows 7/8), Firefox 115+ (ESR)
  and Safari 15.4+.
- **Three languages.** The locale is in the URL (`/uz`, `/ru`, `/en`) and translation keys are
  type-safe.
- **Zero external UI kit.** You write your own primitives in `src/components/ui/`.

---

## Contents

1. [Quick start](#quick-start)
2. [Scripts](#scripts)
3. [Tech stack](#tech-stack)
4. [Project structure](#project-structure)
5. [How auth works](#how-auth-works)
6. [Adding a feature](#adding-a-feature)
7. [Rules](#rules)
8. [Deployment](#deployment)
9. [Pitfalls already handled](#pitfalls-already-handled)
10. [Notes](#notes)

---

## Quick start

Requirements: **Node 24 LTS** and **pnpm** (via corepack). Do not use npm or yarn.

```bash
corepack enable                 # installs pnpm at the version pinned in package.json
pnpm install
cp .env.example .env.local      # set BACKEND_URL; for local http use COOKIE_SECURE=false
pnpm dev                        # http://localhost:8080
```

> On Windows, `corepack enable` may fail with `EPERM` unless run as admin. Install the shim into
> your user folder instead: `corepack enable --install-directory "%APPDATA%\npm" pnpm`

### No backend yet? Use the mock

```bash
pnpm mock:backend               # http://127.0.0.1:4000/api
# .env.local → BACKEND_URL=http://127.0.0.1:4000/api
```

| Login             | Permissions                                                |
| ----------------- | ---------------------------------------------------------- |
| `admin / admin`   | all (`users.*`, `products.*`)                              |
| `viewer / viewer` | only `products.view` (sees the "no access" state on Users) |

The mock also serves `/products`, which is used by the exercise in the [Usage Guide](./docs/GUIDE.md).

### Environment variables

| Variable                | Where       | Description                                                                         |
| ----------------------- | ----------- | ----------------------------------------------------------------------------------- |
| `BACKEND_URL`           | server only | Backend API base, e.g. `https://api.example.uz/api`. Read at runtime, not at build. |
| `COOKIE_SECURE`         | server only | `false` only if the site is served over plain HTTP, or the login cookie is dropped. |
| `NEXT_PUBLIC_APP_NAME`  | client      | Inlined into the bundle **at build time**. Defaults to `CRM`.                       |
| `BUILD_STANDALONE`      | build       | `true` → `output: "standalone"` for self-hosted servers. Not set on Vercel.         |
| `E2E_USERNAME/PASSWORD` | tests       | Optional; enables the full login E2E test.                                          |

---

## Scripts

| Script                                       | Purpose                                                                         |
| -------------------------------------------- | ------------------------------------------------------------------------------- |
| `pnpm dev`                                   | Dev server (Turbopack, port 8080)                                               |
| `pnpm build` / `pnpm start`                  | Production build and server                                                     |
| `pnpm start:standalone`                      | Runs a standalone build (copies `public` and `.next/static` for you)            |
| `pnpm analyze`                               | Bundle analyzer (works on Windows too, via `cross-env`)                         |
| `pnpm typecheck` · `pnpm lint` · `pnpm test` | Quality gate: all three must be clean before a PR                               |
| `pnpm lint:fix` · `pnpm format`              | Biome autofix / format                                                          |
| `pnpm test:e2e`                              | Playwright (run `pnpm build` and `pnpm exec playwright install chromium` first) |
| `pnpm mock:backend`                          | Fake Laravel-style API for local work                                           |

Git hooks (lefthook) run automatically. **pre-commit** runs Biome on staged files. **pre-push** runs
typecheck and the tests. To skip them once: `LEFTHOOK=0 git commit ...`

---

## Tech stack

| Task               | Package                                        | Why                                                                |
| ------------------ | ---------------------------------------------- | ------------------------------------------------------------------ |
| Framework          | `next@15` (App Router)                         | Still supports older browsers (Next 16 requires Chrome 111+)       |
| CSS                | `tailwindcss@3` + `autoprefixer`               | v3.4 works on Chrome 109 / Safari 15 (v4 does not)                 |
| Class merging      | `clsx` + `tailwind-merge@2`                    | `tailwind-merge` v3 is Tailwind v4 only                            |
| i18n               | `next-intl@4`                                  | Locale in the URL, server + client, type-safe keys                 |
| Server data        | `swr@2`                                        | ~4 KB, dedupe, `keepPreviousData`                                  |
| Client state       | `zustand@5`                                    | ~1 KB, no provider                                                 |
| HTTP               | own `fetch` wrapper + XHR upload helper        | 0 KB. The token is added in the BFF, so no interceptors are needed |
| Forms / validation | `react-hook-form@7` + `zod@4`                  | Uncontrolled inputs; the same schema on server and client          |
| Theme              | `next-themes`                                  | No flash on load                                                   |
| Lint + format      | `@biomejs/biome@2`                             | One tool, 10–20× faster than ESLint + Prettier                     |
| Tests              | `vitest` + Testing Library, `@playwright/test` | Fast unit/component tests; real-browser E2E                        |

---

## Project structure

```
src/
├── app/                          # ROUTING ONLY
│   ├── [locale]/                 # /uz, /ru, /en
│   │   ├── layout.tsx            # <html>, font, NextIntlClientProvider, Providers
│   │   ├── providers.tsx         # "use client": SWR, theme, store rehydrate
│   │   ├── error.tsx             # catches (app)/layout errors (e.g. backend down)
│   │   ├── (auth)/login/         # public pages
│   │   └── (app)/                # protected zone: layout checks the session on the server
│   │       ├── page.tsx          # dashboard
│   │       └── users/            # ◀── FEATURE EXAMPLE
│   │           ├── page.tsx      # server: permission → <UsersView/>
│   │           ├── _components/  # users-view (client entry), filters, table
│   │           └── _hooks/       # use-users-list (URL state + SWR)
│   └── api/
│       ├── auth/login|logout/    # token ↔ httpOnly cookie
│       └── backend/[...path]/    # BFF proxy: cookie → Authorization header
├── api/                          # endpoint modules: 1 file = 1 resource (types + fetcher + hook)
├── components/
│   ├── ui/                       # YOUR primitives: button, input, dialog, table...
│   ├── shared/                   # blocks used by 2+ features
│   └── layout/                   # app-shell, sidebar, header, nav-items
├── config/                       # tunable constants (auth paths, cookie name, timeouts)
├── constants/                    # shared schemas (list search params)
├── env/                          # zod-validated env: client.ts, server.ts (lazy)
├── features/auth/                # session, permissions, login form, <Can>
├── hooks/                        # use-search-state, use-debounced-callback, use-error-message
├── i18n/                         # routing, navigation, request, locale-params
├── messages/                     # uz.json, ru.json, en.json
├── services/                     # bff/ (server-only), http/ (client), swr/
├── store/                        # zustand stores
├── types/                        # shared types, module augmentations
├── utils/                        # pure functions (no React)
└── middleware.ts                 # locale routing + optimistic auth guard
```

| What                                | Where                                                              |
| ----------------------------------- | ------------------------------------------------------------------ |
| A URL-bound page                    | `app/[locale]/**/page.tsx` (thin: params, permission, composition) |
| UI/hooks used by one route only     | that route's `_components/`, `_hooks/`                             |
| Domain logic used by several routes | `features/<domain>/`                                               |
| An endpoint                         | `api/<resource>.ts`                                                |
| Global client state                 | `store/`                                                           |
| A pure function                     | `utils/` (no React imports)                                        |
| A setting / magic number            | `config/` or `constants/`                                          |

**Adapting to your backend:** endpoint paths and the cookie name are in `src/config/auth.ts`. The
shape of the `/me` response is mapped to a `Session` in **one place**,
`src/features/auth/session.ts`.

---

## How auth works

```
Login:   Browser ──POST /api/auth/login──▶ route.ts ──▶ Backend /login
         Backend ──{ token, user }──▶ route.ts: token → httpOnly cookie, browser gets only { user }
Request: Browser ──/api/backend/users (cookie sent automatically)──▶ BFF ──Bearer token──▶ Backend
401:     BFF clears the cookie ──▶ fetch wrapper ──▶ /{locale}/login?next=...
Logout:  POST /api/auth/logout ──▶ token revoked on the backend ──▶ cookie cleared ──▶ full reload
```

- **Middleware** only checks that the cookie _exists_. It is a fast, optimistic redirect.
- **`(app)/layout.tsx`** validates the token on the server via `/me`. This is the real check.
  - If the token is rejected (401/403), the user is redirected to login.
  - If the backend is unreachable (5xx or timeout), an error page with a **Retry** button is shown.
    Users are **not** logged out just because the backend had a short outage.
- **CSRF:** all mutating requests are accepted only from our own `Origin`, and the cookie is
  `SameSite=Lax`.
- **`<Can permission="...">`** only hides UI. The backend must still enforce permissions (403).

---

## Adding a feature

1. **`src/api/<resource>.ts`**: define the types, URL, SWR key `[url, params]`, fetcher and hook.
   Use `src/api/users.ts` as the template.
2. **`app/[locale]/(app)/<route>/page.tsx`**: a server component. It calls
   `resolveLocale(params)`, checks the permission, then renders the client view inside `<Suspense>`.
3. **`_components/<route>-view.tsx`**: the client entry, with `"use client"` at the top. Put the data
   logic in `_hooks/use-<route>-list.ts`.
4. **Text**: add every key to **all three** files, `src/messages/{uz,ru,en}.json`. `pnpm test`
   enforces this.
5. **Menu**: add an entry to `src/components/layout/nav-items.ts`. You can attach an optional
   `permission`.
6. After a mutation, call `await invalidate(url)` to refresh every cached variant of that list.

---

## Rules

**Server vs client**

- `page.tsx` and `layout.tsx` stay **Server Components**. Put `"use client"` only on the entry file
  imported from a server component, and keep that client boundary as low in the tree as possible.
- Server-only files start with `import "server-only";`. Never store per-user data at module level on
  the server, because it is shared by all users.
- Never call `redirect()` or `notFound()` inside `try/catch`. Never swallow Next's internal errors:
  call `unstable_rethrow(error)` in the catch block.
- A component that uses `useSearchParams` must be inside `<Suspense>`.

**Navigation and i18n**

- For internal links use `Link`, `useRouter`, `redirect` and `usePathname` from **`@/i18n/navigation`**.
  Do not use `next/link`.
- Every user-visible string goes through `t(...)`. Format dates and numbers with next-intl formatters.
  The time zone is fixed to `Asia/Tashkent`, which prevents hydration mismatches.

**Data**

- Server data lives in SWR (`src/api/*`). URL state uses `useSearchState` + zod. Global UI state goes
  in Zustand. Local state uses `useState`. Never copy server data into Zustand.
- Use a stable `EMPTY_*` array for list fallbacks.
- Write backend 422 validation errors into the form fields with `applyServerErrors`.

**Code style** (enforced by Biome)

- Tabs, a 100-character line width, double quotes, semicolons and no trailing commas.
- Files and folders are named in **kebab-case**. Components use named exports. The exception is Next's
  special files (`page`, `layout`, `error`...), which use default exports.
- `any`, `@ts-ignore` and the non-null assertion `!` are forbidden. Use `as` only with a comment
  explaining why.
- Import heavy libraries (Excel/PDF, charts, editors) only via `await import()` or `next/dynamic`.

**Browser compatibility** (Chrome 109 / Safari 15.4)

- In client code, do not use these JavaScript APIs: `toSorted`, `toReversed`, `toSpliced`, `with`,
  `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, `AbortSignal.any`, `AbortSignal.timeout`,
  `Array.fromAsync`.
- In hand-written CSS, do not use `color-mix()`, `@starting-style` or CSS nesting.

**Security**

- Keep the token only in the httpOnly cookie. Never put a secret in a `NEXT_PUBLIC_*` variable.
- Pass every redirect parameter (`?next=`) through `getSafeRedirect`.
- A new route handler must call `isSameOrigin` for mutating methods.

---

## Deployment

### Vercel (demo)

- Set `BACKEND_URL` and `NEXT_PUBLIC_APP_NAME`. **Do not** set `BUILD_STANDALONE`.
- Vercel functions limit the request body to about 4.5 MB, so large uploads only work on your own
  server.

### Own server (production, port 8080)

```bash
pnpm install --frozen-lockfile
BUILD_STANDALONE=true pnpm build
BACKEND_URL=https://api.example.uz/api pnpm start:standalone
```

- Use Node 24 LTS, and manage the process with `pm2` or `systemd`.
- Configure nginx in front:

  ```nginx
  client_max_body_size 50M;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  ```

  Without these headers, redirects point to the internal address and the backend cannot see real
  client IPs.
- Without HTTPS, set `COOKIE_SECURE=false`. HTTPS is strongly recommended.
- **GitLab CI** (`.gitlab-ci.yml`) runs lint, typecheck, unit tests and the standalone build, plus a
  manual E2E job. Add `NEXT_PUBLIC_*` variables under _Settings → CI/CD → Variables_, because they
  are needed at build time.

---

## Pitfalls already handled

The kit was verified with typecheck, lint, unit/component tests, a production build and real HTTP
requests against the mock backend. These traps are already handled for you:

| Problem                                                                          | Solution                                                               |
| -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Next 15.5 route types reject `params: Promise<{ locale: Locale }>` at build time | `params: Promise<{ locale: string }>` narrowed by `resolveLocale()`    |
| `app/not-found.tsx` requires a root `app/layout.tsx`                             | A pass-through `src/app/layout.tsx`                                    |
| `useSearchParams` in a shared layout breaks prerendering                         | `LocaleSwitcher` reads the query only on click                         |
| Backend outage logs everyone out                                                 | 401/403 → logout; 5xx/timeout → error page with Retry                  |
| A `try/catch` around `cookies()` silently turns a protected page **static**      | `unstable_rethrow` + `dynamic = "force-dynamic"` on the protected zone |
| No timeouts on auth calls; login returns 500 when the backend is down            | `AUTH_TIMEOUT_MS` (15 s); 502/504 responses                            |
| `?next=/\t/evil.com` becomes `//evil.com` in the browser (open redirect)         | Control characters are rejected (covered by a test)                    |
| Cookie deletion without matching attributes is ignored by some browsers          | Same `secure`/`sameSite`/`path` used for set and delete                |
| 401 on the login page itself → infinite reload                                   | No redirect when already on `/login`                                   |
| BFF follows backend redirects with the token; path traversal via `..` or `\`     | `redirect: "manual"`; such segments are rejected with 400              |
| `ANALYZE=true` script fails on Windows                                           | `cross-env`                                                            |
| CRLF line endings on Windows conflict with Biome                                 | `.gitattributes` forces LF                                             |

---

## Notes

- **Standalone build on Windows** fails with `EPERM`, because pnpm symlinks need extra rights. Build
  standalone on Linux/CI, or turn on Windows Developer Mode.
- **Next 15** still receives security backports (currently `15.5.31`). Run
  `pnpm up next@15 @next/bundle-analyzer@15` regularly.
- When moving off older browsers, upgrading to Next 16 + Tailwind v4 is straightforward and the
  structure stays the same.
- `x-forwarded-for` is forwarded to the backend. Without nginx in front, a client can spoof it, so
  don't base security decisions on it.
- There is no CSP header yet. Because of the `next-themes` inline script, it must be added later
  with a nonce. HSTS is set by nginx or Vercel.
