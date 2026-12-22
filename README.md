# Next.js + TypeScript CRM Starter Kit

Katta CRM loyihalari uchun shablon: **Next 15 (App Router) · React 19 · TypeScript strict ·
Tailwind 3 · next-intl · SWR · Zustand · zod · react-hook-form · Biome · Vitest · Playwright**.

Auth — httpOnly cookie + BFF proxy: token brauzerda (JS, localStorage, konsol) **hech qachon** ko'rinmaydi.
Brauzerlar: Chrome/Edge 109+, Firefox 115+, Safari 15.4+.

To'liq arxitektura va qoidalar — loyiha qo'llanmasida (`readme`). Bu fayl — tez boshlash va qo'llanmadan
farqlar.

## Tez boshlash

```bash
corepack enable            # pnpm package.json'dagi versiyada
pnpm install
cp .env.example .env.local # BACKEND_URL ni yozing; lokal http uchun COOKIE_SECURE=false
pnpm dev                   # http://localhost:8080
```

Backend hali tayyor bo'lmasa — mock backend:

```bash
pnpm mock:backend          # http://127.0.0.1:4000/api
# .env.local: BACKEND_URL=http://127.0.0.1:4000/api
# login: admin/admin (barcha ruxsatlar), viewer/viewer (users.view yo'q)
```

## Skriptlar

| Skript                                       | Vazifa                                                                     |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm dev`                                   | Dev server (Turbopack, 8080)                                               |
| `pnpm build` / `pnpm start`                  | Production build va server                                                 |
| `pnpm start:standalone`                      | Standalone build'ni ishga tushirish (statik fayllarni o'zi ko'chiradi)     |
| `pnpm analyze`                               | Bundle tahlili (Windows'da ham ishlaydi — `cross-env`)                     |
| `pnpm typecheck` · `pnpm lint` · `pnpm test` | Sifat tekshiruvi (PR'dan oldin uchalasi toza bo'lsin)                      |
| `pnpm test:e2e`                              | Playwright (oldin `pnpm build` va `pnpm exec playwright install chromium`) |
| `pnpm mock:backend`                          | Soxta API                                                                  |

## Yangi feature qo'shish (qisqacha)

1. `src/api/<resurs>.ts` — tur, URL, kalit `[url, params]`, fetcher, hook (namuna: `src/api/users.ts`).
2. `src/app/[locale]/(app)/<route>/page.tsx` — server: `resolveLocale(params)` → ruxsat → client view.
3. `_components/*-view.tsx` (`"use client"`), `_hooks/use-*-list.ts` (URL state + SWR).
4. Matnlar — `src/messages/{uz,ru,en}.json` ning **uchalasiga** (`pnpm test` tekshiradi).
5. Menyu — `src/components/layout/nav-items.ts`.

## Qo'llanmadan (`readme`) farqlar — topilgan muammolar va yechimlar

Qo'llanmadagi kod qadamma-qadam yozib, `typecheck`, `lint`, `test`, `build` va mock backend bilan
haqiqiy HTTP so'rovlarda tekshirildi. Quyidagilar tuzatildi:

### Build'ni yiqitadigan (kritik)

| #   | Muammo                                                                                              | Yechim                                                                                              |
| --- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1   | `params: Promise<{ locale: Locale }>` — Next 15.5 route tiplari build'da rad etadi                  | `params: Promise<{ locale: string }>` + `resolveLocale()` (`src/i18n/locale-params.ts`) toraytiradi |
| 2   | `app/not-found.tsx` bor, lekin `app/layout.tsx` yo'q                                                | Children'ni o'tkazuvchi `src/app/layout.tsx` qo'shildi                                              |
| 3   | `LocaleSwitcher` `useSearchParams` ishlatadi, `(auth)` layout'da `Suspense` yo'q → prerender xatosi | Query bosilgan paytda `window.location.search` dan o'qiladi — Suspense kerak emas                   |
| 4   | `fonts.ts` mavjud bo'lmagan `Brand-*.woff2` fayllarini kutadi                                       | Vaqtincha `next/font/google` Inter (lotin+kirill, build paytida yuklanadi); local variant izohda    |
| 5   | `ForbiddenState`, `AppShell`, `(auth)/layout`, dashboard, `[locale]/not-found` berilmagan           | Yozildi (sidebar + header, logout, til, tema)                                                       |
| 6   | 7.4: `<Can>` ichida faqat izoh → `children` yo'q, TS xatosi                                         | Izoh `<Can>` tashqarisiga chiqarildi                                                                |
| 7   | `"analyze": "ANALYZE=true ..."` Windows'da ishlamaydi                                               | `cross-env`                                                                                         |
| 8   | `jsdom@latest` Node 24.15+ talab qiladi (engine-strict o'rnatishni to'xtatadi)                      | `jsdom@^26`                                                                                         |

### Xavfsizlik / ishonchlilik

| #   | Muammo                                                                                                                            | Yechim                                                                                                            |
| --- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| 9   | `getSession` backend 5xx/timeout'da `null` qaytaradi → backend 1 daqiqa o'chsa **hamma login'ga otiladi**                         | 401/403 → `null`, qolgani → throw → `[locale]/error.tsx` "Qayta urinish". Login sahifasi `getSessionSafe`         |
| 10  | Server kodidagi `try/catch` Next ichki signallarini yutishi mumkin → sahifa jimgina **statik** bo'lib, sessiya tekshiruvi o'chadi | `cookies()`/`getLocale()` try'dan tashqarida, `unstable_rethrow`; `(app)` va login'da `dynamic = "force-dynamic"` |
| 11  | Login/logout/`/me` fetch'ida timeout yo'q, login'da backend o'chsa 500                                                            | `AUTH_TIMEOUT_MS` (15 s), backend xatosida 502                                                                    |
| 12  | BFF: timeout va tarmoq xatosi farqlanmaydi; backend redirect'iga token bilan ergashadi                                            | 504/502, `redirect: "manual"`, `\` segmentlari ham bloklanadi                                                     |
| 13  | `getSafeRedirect` `"/\t/evil.com"` ni o'tkazadi (brauzer tab'ni olib tashlaydi → `//evil.com`)                                    | Boshqaruv belgilari bloklanadi + test                                                                             |
| 14  | `x-forwarded-host: a, b` (proxy zanjiri) da `isSameOrigin` doim `false`                                                           | Birinchi qiymat olinadi                                                                                           |
| 15  | Cookie o'chirish atributsiz (`secure`/`sameSite` mos kelmasa ba'zi brauzerlar o'chirmaydi)                                        | `getExpiredAuthCookieOptions()` bir xil atributlar bilan                                                          |
| 16  | `redirectToLogin`: locale'siz yo'lda noto'g'ri `next`, login sahifasida 401 → cheksiz reload                                      | Locale tekshiriladi, `/login` da redirect yo'q                                                                    |
| 17  | Middleware locale'siz yo'lda (`/users`) doim `uz` ga otadi                                                                        | Avval next-intl tilni aniqlaydi (`Accept-Language`/cookie), keyin auth                                            |
| 18  | `BACKEND_URL` oxirida `/` bo'lsa `//users`                                                                                        | `transform` bilan olib tashlanadi                                                                                 |

### Kichik tuzatishlar

- HTTP client: javob **tanasi** ham timeout ichida o'qiladi; tashqi `signal` listener'i tozalanadi.
- Upload: `xhr.timeout`, 401 → login, oldindan bekor qilingan signal.
- `useErrorMessage` — `useCallback`; 502/504 → "aloqa yo'q".
- `toSession` — `roles` yo'q yoki `{ data: {...} }` o'ramidagi javob ham qabul qilinadi.
- `FormFieldError` — tarjimasi yo'q zod xabari xato bermaydi, matnning o'zi ko'rsatiladi.
- `UsersFilters` — URL tashqaridan o'zgarsa (orqaga tugmasi) qidiruv input'i sinxronlanadi.
- `generateMetadata` — `getTranslations({ locale, namespace })` (requestLocale'ga bog'liq emas).
- `vite-tsconfig-paths` o'rniga Vite'ning o'zidagi `resolve.tsconfigPaths`; `vitest.setup.ts` da `cleanup`.
- Biome 2.6: `recommended` → `preset` (`biome migrate`).
- Playwright: backend'siz ham ishlaydi; CI image versiyasi `@playwright/test` bilan bir xil (1.66.1).
- `scripts/start-standalone.mjs` — `cp -r` o'rniga kross-platforma.

## Eslatmalar

- **Windows'da standalone build** (`BUILD_STANDALONE=true pnpm build`) pnpm symlink'lari sababli `EPERM`
  beradi — bu Next+pnpm'ning Windows cheklovi. Standalone faqat Linux/CI'da quriladi (GitLab `build` job),
  yoki Windows'da Developer Mode yoqiladi.
- **Next 15** — `backport` tegida xavfsizlik yangilanishlarini olmoqda (hozir `15.5.31`). Har oy
  `pnpm up next@15 @next/bundle-analyzer@15` qiling.
- `x-forwarded-for` backend'ga o'tadi. Next oldida nginx bo'lmasa, uni foydalanuvchi soxtalashi mumkin —
  IP bo'yicha qaror qabul qiladigan joyda bunga ishonmang.
- CSP hali yo'q (`next-themes` inline skripti sababli nonce bilan keyin qo'shiladi).
