# Next.js + TypeScript CRM Starter Kit

[English](./README.md) · **O'zbekcha**

> 📘 **Loyihaga yangi qo'shildingizmi? [Qadamma-qadam foydalanish qo'llanmasi](./docs/GUIDE.uz.md)
> dan boshlang.** Unda noldan to'liq sahifa yaratish ko'rsatilgan.

Katta CRM va admin panel frontendlari uchun production'ga tayyor shablon. Maqsad: **tez yuklanish,
kichik bundle, xavfsiz auth, eski brauzerlarda ham ishlash, oson kengaytirish.** Har bir qatlam
uchun bittadan to'liq, ishlaydigan namuna berilgan.

**Next 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS 3 · next-intl · SWR ·
Zustand · zod · react-hook-form · Biome · Vitest · Playwright · lefthook · GitLab CI**

- **Xavfsiz auth.** httpOnly cookie va BFF proxy ishlatiladi. Token JavaScript'da, `localStorage`'da,
  URL'da va konsolda **hech qachon** ko'rinmaydi.
- **Eski brauzerlar.** Chrome/Edge 109+ (Windows 7/8 dagi oxirgi versiya), Firefox 115+ (ESR) va
  Safari 15.4+ qo'llab-quvvatlanadi.
- **Uch til.** Til URL'da turadi (`/uz`, `/ru`, `/en`), tarjima kalitlari type-safe.
- **Tashqi UI kutubxona yo'q.** Primitivlarni `src/components/ui/` ga o'zingiz yozasiz.

---

## Mundarija

1. [Tez boshlash](#tez-boshlash)
2. [Skriptlar](#skriptlar)
3. [Stack](#stack)
4. [Papka tuzilmasi](#papka-tuzilmasi)
5. [Auth qanday ishlaydi](#auth-qanday-ishlaydi)
6. [Yangi feature qo'shish](#yangi-feature-qoshish)
7. [Qoidalar](#qoidalar)
8. [Ishga tushirish (deploy)](#ishga-tushirish-deploy)
9. [Oldindan hal qilingan muammolar](#oldindan-hal-qilingan-muammolar)
10. [Eslatmalar](#eslatmalar)

---

## Tez boshlash

Talablar: **Node 24 LTS** va **pnpm** (corepack orqali). `npm` va `yarn` ishlatilmaydi.

```bash
corepack enable                 # pnpm package.json'dagi versiyada o'rnatiladi
pnpm install
cp .env.example .env.local      # BACKEND_URL ni yozing; lokal http uchun COOKIE_SECURE=false
pnpm dev                        # http://localhost:8080
```

> Windows'da `corepack enable` admin huquqisiz `EPERM` xatosini berishi mumkin. U holda shim'ni
> foydalanuvchi papkasiga o'rnating: `corepack enable --install-directory "%APPDATA%\npm" pnpm`

### Backend hali tayyor emasmi? Mock backend

```bash
pnpm mock:backend               # http://127.0.0.1:4000/api
# .env.local → BACKEND_URL=http://127.0.0.1:4000/api
```

| Login             | Ruxsatlar                                                                   |
| ----------------- | --------------------------------------------------------------------------- |
| `admin / admin`   | hammasi (`users.*`, `products.*`)                                           |
| `viewer / viewer` | faqat `products.view` (Foydalanuvchilar sahifasida "ruxsat yo'q" ko'rinadi) |

Mock `/products` endpoint'ini ham beradi. U [qo'llanmadagi](./docs/GUIDE.uz.md) mashq uchun.

### Muhit o'zgaruvchilari

| O'zgaruvchi             | Qayerda      | Tavsif                                                                                         |
| ----------------------- | ------------ | ---------------------------------------------------------------------------------------------- |
| `BACKEND_URL`           | faqat server | Backend API manzili, masalan `https://api.example.uz/api`. Build'da emas, runtime'da o'qiladi. |
| `COOKIE_SECURE`         | faqat server | Sayt oddiy HTTP'da ishlasagina `false`. Aks holda login cookie saqlanmaydi.                    |
| `NEXT_PUBLIC_APP_NAME`  | client       | **Build paytida** bundle'ga yoziladi. Default: `CRM`.                                          |
| `BUILD_STANDALONE`      | build        | `true` bo'lsa o'z serveringiz uchun `output: "standalone"`. Vercel'da qo'yilmaydi.             |
| `E2E_USERNAME/PASSWORD` | testlar      | Ixtiyoriy. Berilsa to'liq login E2E testi ishlaydi.                                            |

---

## Skriptlar

| Skript                                       | Vazifa                                                                              |
| -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm dev`                                   | Dev server (Turbopack, port 8080)                                                   |
| `pnpm build` / `pnpm start`                  | Production build va server                                                          |
| `pnpm start:standalone`                      | Standalone build'ni ishga tushiradi (`public` va `.next/static` ni o'zi ko'chiradi) |
| `pnpm analyze`                               | Bundle tahlili (`cross-env` tufayli Windows'da ham ishlaydi)                        |
| `pnpm typecheck` · `pnpm lint` · `pnpm test` | Sifat nazorati: PR'dan oldin uchalasi toza bo'lishi shart                           |
| `pnpm lint:fix` · `pnpm format`              | Biome bilan avtomatik tuzatish / formatlash                                         |
| `pnpm test:e2e`                              | Playwright (oldin `pnpm build` va `pnpm exec playwright install chromium`)          |
| `pnpm mock:backend`                          | Lokal ishlash uchun Laravel uslubidagi soxta API                                    |

Git hook'lar (lefthook) avtomatik ishlaydi. **pre-commit** stage qilingan fayllarda Biome'ni
ishlatadi. **pre-push** typecheck va testlarni ishlatadi. Bir martalik o'chirish:
`LEFTHOOK=0 git commit ...`

---

## Stack

| Vazifa              | Paket                                          | Nima uchun                                                               |
| ------------------- | ---------------------------------------------- | ------------------------------------------------------------------------ |
| Framework           | `next@15` (App Router)                         | Eski brauzerlarni hali qo'llab-quvvatlaydi (Next 16 — faqat Chrome 111+) |
| CSS                 | `tailwindcss@3` + `autoprefixer`               | v3.4 Chrome 109 / Safari 15 da ishlaydi (v4 ishlamaydi)                  |
| Class birlashtirish | `clsx` + `tailwind-merge@2`                    | `tailwind-merge` v3 faqat Tailwind v4 uchun                              |
| i18n                | `next-intl@4`                                  | Til URL'da, server + client, type-safe kalitlar                          |
| Server ma'lumoti    | `swr@2`                                        | ~4 KB, dedupe, `keepPreviousData`                                        |
| Client state        | `zustand@5`                                    | ~1 KB, provider'siz                                                      |
| HTTP                | o'zimizning `fetch` wrapper + XHR upload       | 0 KB. Token BFF'da qo'shiladi, shuning uchun interceptor kerak emas      |
| Forma / validatsiya | `react-hook-form@7` + `zod@4`                  | Uncontrolled input'lar; server va client'da bir xil schema               |
| Tema                | `next-themes`                                  | Sahifa ochilganda "miltillash" yo'q                                      |
| Lint + format       | `@biomejs/biome@2`                             | Bitta asbob, ESLint + Prettier'dan 10–20× tez                            |
| Testlar             | `vitest` + Testing Library, `@playwright/test` | Tez unit/komponent testlar; haqiqiy brauzerda E2E                        |

---

## Papka tuzilmasi

```
src/
├── app/                          # FAQAT routing
│   ├── [locale]/                 # /uz, /ru, /en
│   │   ├── layout.tsx            # <html>, font, NextIntlClientProvider, Providers
│   │   ├── providers.tsx         # "use client": SWR, tema, store rehydrate
│   │   ├── error.tsx             # (app)/layout xatolari (masalan backend o'chiq)
│   │   ├── (auth)/login/         # ochiq sahifalar
│   │   └── (app)/                # himoyalangan zona: layout sessiyani serverda tekshiradi
│   │       ├── page.tsx          # dashboard
│   │       └── users/            # ◀── FEATURE NAMUNASI
│   │           ├── page.tsx      # server: ruxsat → <UsersView/>
│   │           ├── _components/  # users-view (client kirish nuqtasi), filtrlar, jadval
│   │           └── _hooks/       # use-users-list (URL state + SWR)
│   └── api/
│       ├── auth/login|logout/    # token ↔ httpOnly cookie
│       └── backend/[...path]/    # BFF proxy: cookie → Authorization header
├── api/                          # endpoint modullari: 1 fayl = 1 resurs (tur + fetcher + hook)
├── components/
│   ├── ui/                       # O'ZINGIZ yozadigan primitivlar: button, input, dialog, table...
│   ├── shared/                   # 2+ feature ishlatadigan bloklar
│   └── layout/                   # app-shell, sidebar, header, nav-items
├── config/                       # sozlanadigan konstantalar (auth yo'llari, cookie nomi, timeout'lar)
├── constants/                    # umumiy schemalar (ro'yxat qidiruv parametrlari)
├── env/                          # zod bilan tekshirilgan env: client.ts, server.ts (lazy)
├── features/auth/                # sessiya, ruxsatlar, login forma, <Can>
├── hooks/                        # use-search-state, use-debounced-callback, use-error-message
├── i18n/                         # routing, navigation, request, locale-params
├── messages/                     # uz.json, ru.json, en.json
├── services/                     # bff/ (server-only), http/ (client), swr/
├── store/                        # zustand store'lar
├── types/                        # umumiy turlar, module augmentation
├── utils/                        # sof funksiyalar (React'siz)
└── middleware.ts                 # locale routing + optimistik auth guard
```

| Narsa                                       | Joyi                                                             |
| ------------------------------------------- | ---------------------------------------------------------------- |
| URL'ga bog'liq sahifa                       | `app/[locale]/**/page.tsx` (yupqa: params, ruxsat, kompozitsiya) |
| Faqat bitta route'ga tegishli UI/hook       | o'sha route ichidagi `_components/`, `_hooks/`                   |
| Bir nechta route ishlatadigan domen mantiqi | `features/<domen>/`                                              |
| Endpoint                                    | `api/<resurs>.ts`                                                |
| Global client state                         | `store/`                                                         |
| Sof funksiya                                | `utils/` (React importi yo'q)                                    |
| Sozlama / magic son                         | `config/` yoki `constants/`                                      |

**Backend'ga moslash:** endpoint yo'llari va cookie nomi `src/config/auth.ts` da. `/me` javobining
shakli `Session` ga **bitta joyda** moslanadi: `src/features/auth/session.ts`.

---

## Auth qanday ishlaydi

```
Login:   Brauzer ──POST /api/auth/login──▶ route.ts ──▶ Backend /login
         Backend ──{ token, user }──▶ route.ts: token → httpOnly cookie, brauzerga faqat { user }
So'rov:  Brauzer ──/api/backend/users (cookie avtomatik)──▶ BFF ──Bearer token──▶ Backend
401:     BFF cookie'ni o'chiradi ──▶ fetch wrapper ──▶ /{locale}/login?next=...
Logout:  POST /api/auth/logout ──▶ backend'da token bekor ──▶ cookie o'chadi ──▶ to'liq reload
```

- **Middleware** faqat cookie _bor-yo'qligini_ tekshiradi. Bu tez, optimistik redirect.
- **`(app)/layout.tsx`** tokenni serverda `/me` orqali tekshiradi. Haqiqiy tekshiruv shu.
  - Token rad etilsa (401/403), foydalanuvchi login sahifasiga yo'naltiriladi.
  - Backend ishlamasa (5xx yoki timeout), **"Qayta urinish"** tugmali xato sahifasi chiqadi.
    Backend qisqa muddat o'chsa foydalanuvchilar tizimdan **chiqarib yuborilmaydi**.
- **CSRF:** o'zgartiruvchi so'rovlar faqat o'z `Origin`'imizdan qabul qilinadi. Cookie
  `SameSite=Lax`.
- **`<Can permission="...">`** faqat UI'ni yashiradi. Ruxsatni backend ham tekshirishi shart (403).

---

## Yangi feature qo'shish

1. **`src/api/<resurs>.ts`**: turlar, URL, SWR kaliti `[url, params]`, fetcher va hook. Namuna
   sifatida `src/api/users.ts` dan foydalaning.
2. **`app/[locale]/(app)/<route>/page.tsx`**: server komponent. U `resolveLocale(params)` ni
   chaqiradi, ruxsatni tekshiradi va client view'ni `<Suspense>` ichida render qiladi.
3. **`_components/<route>-view.tsx`**: client kirish nuqtasi, tepasida `"use client"`. Data mantiqi
   `_hooks/use-<route>-list.ts` ga yoziladi.
4. **Matnlar**: har bir kalitni **uchala** faylga qo'shing — `src/messages/{uz,ru,en}.json`.
   `pnpm test` buni tekshiradi.
5. **Menyu**: `src/components/layout/nav-items.ts` ga qo'shing. Ixtiyoriy `permission` berish
   mumkin.
6. Mutation'dan keyin `await invalidate(url)` chaqiring. U shu ro'yxatning keshdagi barcha
   variantlarini yangilaydi.

---

## Qoidalar

**Server va client**

- `page.tsx` va `layout.tsx` **Server Component** bo'lib qoladi. `"use client"` faqat server
  komponentdan import qilinadigan kirish fayliga yoziladi. Client chegarasini iloji boricha pastda
  qo'ying.
- Server fayllari `import "server-only";` bilan boshlanadi. Serverda modul darajasida foydalanuvchi
  ma'lumoti saqlanmaydi, chunki u hamma foydalanuvchi uchun umumiy bo'ladi.
- `redirect()` va `notFound()` `try/catch` ichida chaqirilmaydi. Next'ning ichki xatolarini yutib
  yubormang: catch blokida `unstable_rethrow(error)` chaqiring.
- `useSearchParams` ishlatadigan komponent `<Suspense>` ichida bo'lishi shart.

**Navigatsiya va i18n**

- Ichki havolalar uchun `Link`, `useRouter`, `redirect` va `usePathname` faqat
  **`@/i18n/navigation`** dan olinadi. `next/link` ishlatilmaydi.
- Foydalanuvchiga ko'rinadigan har bir matn `t(...)` orqali o'tadi. Sana va sonlar next-intl
  formatter'i bilan formatlanadi. Vaqt zonasi `Asia/Tashkent` ga qotirilgan, shuning uchun hydration
  xatosi bo'lmaydi.

**Data**

- Server ma'lumoti SWR'da (`src/api/*`) saqlanadi. URL state `useSearchState` + zod bilan, global UI
  state Zustand'da, lokal state `useState` bilan. Server ma'lumoti Zustand'ga ko'chirilmaydi.
- Ro'yxatlarda zaxira qiymat sifatida barqaror `EMPTY_*` massiv ishlatiladi.
- Backend'ning 422 validatsiya xatolari `applyServerErrors` bilan forma maydonlariga yoziladi.

**Kod uslubi** (Biome majburlaydi)

- Tab, qator uzunligi 100 belgi, qo'shtirnoq, nuqta-vergul, trailing comma yo'q.
- Fayl va papka nomlari **kebab-case**. Komponentlar named export qilinadi. Istisno — Next maxsus
  fayllari (`page`, `layout`, `error`...), ular default export.
- `any`, `@ts-ignore` va non-null assertion `!` taqiqlangan. `as` faqat sababi yozilgan izoh bilan
  ishlatiladi.
- Og'ir kutubxonalar (Excel/PDF, grafik, editor) faqat `await import()` yoki `next/dynamic` bilan
  yuklanadi.

**Brauzer mosligi** (Chrome 109 / Safari 15.4)

- Client kodida quyidagi JavaScript API'lar ishlatilmaydi: `toSorted`, `toReversed`, `toSpliced`,
  `with`, `Object.groupBy`, `Map.groupBy`, `Promise.withResolvers`, `AbortSignal.any`,
  `AbortSignal.timeout`, `Array.fromAsync`.
- Qo'lda yozilgan CSS'da `color-mix()`, `@starting-style` va CSS nesting ishlatilmaydi.

**Xavfsizlik**

- Token faqat httpOnly cookie'da saqlanadi. Maxfiy qiymat hech qachon `NEXT_PUBLIC_*` o'zgaruvchiga
  yozilmaydi.
- Har bir redirect parametri (`?next=`) `getSafeRedirect` orqali o'tkaziladi.
- Yangi route handler o'zgartiruvchi metodlarda `isSameOrigin` ni tekshirishi shart.

---

## Ishga tushirish (deploy)

### Vercel (demo)

- `BACKEND_URL` va `NEXT_PUBLIC_APP_NAME` ni qo'ying. `BUILD_STANDALONE` ni **qo'ymang**.
- Vercel funksiyalarida so'rov hajmi taxminan 4.5 MB bilan cheklangan. Katta fayl yuklash faqat o'z
  serveringizda ishlaydi.

### O'z serveringiz (production, port 8080)

```bash
pnpm install --frozen-lockfile
BUILD_STANDALONE=true pnpm build
BACKEND_URL=https://api.example.uz/api pnpm start:standalone
```

- Node 24 LTS ishlatiladi, jarayon `pm2` yoki `systemd` bilan boshqariladi.
- Oldidagi nginx sozlamasi:

  ```nginx
  client_max_body_size 50M;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_set_header X-Forwarded-Proto $scheme;
  ```

  Bu headerlarsiz redirect'lar ichki manzilga ketadi va backend foydalanuvchining haqiqiy IP'sini
  ko'rmaydi.
- HTTPS bo'lmasa `COOKIE_SECURE=false` qiling. HTTPS qat'iy tavsiya etiladi.
- **GitLab CI** (`.gitlab-ci.yml`) lint, typecheck, unit testlar va standalone build'ni bajaradi,
  qo'lda ishga tushiriladigan E2E job ham bor. `NEXT_PUBLIC_*` o'zgaruvchilarini _Settings → CI/CD →
  Variables_ ga qo'shing, chunki ular build paytida kerak.

---

## Oldindan hal qilingan muammolar

Kit typecheck, lint, unit va komponent testlar, production build hamda mock backend'ga yuborilgan
haqiqiy HTTP so'rovlar bilan tekshirilgan. Quyidagi tuzoqlar allaqachon hal qilingan:

| Muammo                                                                                    | Yechim                                                                       |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Next 15.5 route tiplari build'da `params: Promise<{ locale: Locale }>` ni rad etadi       | `params: Promise<{ locale: string }>`, `resolveLocale()` bilan toraytiriladi |
| `app/not-found.tsx` uchun root `app/layout.tsx` shart                                     | Children'ni o'tkazuvchi `src/app/layout.tsx`                                 |
| Umumiy layout'dagi `useSearchParams` prerender'ni buzadi                                  | `LocaleSwitcher` query'ni faqat bosilganda o'qiydi                           |
| Backend o'chsa hamma tizimdan chiqib ketadi                                               | 401/403 → logout; 5xx/timeout → "Qayta urinish" sahifasi                     |
| `cookies()` atrofidagi `try/catch` himoyalangan sahifani jimgina **statik** qilib qo'yadi | `unstable_rethrow` va himoyalangan zonada `dynamic = "force-dynamic"`        |
| Auth so'rovlarida timeout yo'q; backend o'chsa login 500 qaytaradi                        | `AUTH_TIMEOUT_MS` (15 s); 502/504 javoblar                                   |
| `?next=/\t/evil.com` brauzerda `//evil.com` ga aylanadi (open redirect)                   | Boshqaruv belgilari rad etiladi (test bilan qoplangan)                       |
| Atributlari mos kelmagan cookie o'chirishni ba'zi brauzerlar e'tiborsiz qoldiradi         | O'rnatish va o'chirishda bir xil `secure`/`sameSite`/`path`                  |
| Login sahifasining o'zida 401 → cheksiz reload                                            | `/login` da redirect qilinmaydi                                              |
| BFF backend redirect'iga token bilan ergashadi; `..` yoki `\` orqali path traversal       | `redirect: "manual"`; bunday segmentlar 400 bilan rad etiladi                |
| `ANALYZE=true` skripti Windows'da ishlamaydi                                              | `cross-env`                                                                  |
| Windows'dagi CRLF qator oxirlari Biome bilan to'qnashadi                                  | `.gitattributes` LF'ga majburlaydi                                           |

---

## Eslatmalar

- **Windows'da standalone build** `EPERM` xatosini beradi, chunki pnpm symlink'lari qo'shimcha
  huquq talab qiladi. Standalone'ni Linux/CI'da quring yoki Windows Developer Mode'ni yoqing.
- **Next 15** hali xavfsizlik yangilanishlarini olmoqda (hozir `15.5.31`). Muntazam ravishda
  `pnpm up next@15 @next/bundle-analyzer@15` qiling.
- Eski brauzerlardan voz kechilgan kuni Next 16 + Tailwind v4 ga o'tish oson — tuzilma o'zgarmaydi.
- `x-forwarded-for` backend'ga uzatiladi. Oldida nginx bo'lmasa, mijoz uni soxtalashi mumkin, shuning
  uchun xavfsizlik qarorlarini unga asoslamang.
- CSP header hali yo'q. `next-themes` inline skripti sababli u keyinroq nonce bilan qo'shiladi. HSTS'ni
  nginx yoki Vercel qo'yadi.
