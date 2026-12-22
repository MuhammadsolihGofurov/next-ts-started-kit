# Foydalanish qo'llanmasi

[English](./GUIDE.md) · **O'zbekcha** · [← README](../README.uz.md)

Bu qo'llanma loyihaga endi qo'shilgan dasturchi uchun yozilgan. Uni boshidan oxirigacha **tartib
bilan** o'qing va har bir qadamni o'zingiz bajaring. Oxirida noldan to'liq ishlaydigan sahifa
yaratgan bo'lasiz: ro'yxat, qidiruv, sahifalash va yangi yozuv qo'shish formasi bilan.

> Next.js, React va TypeScript'ni boshlang'ich darajada bilsangiz yetarli. Qolgan hammasi shu yerda
> tushuntirilgan.

---

## Mundarija

1. [Kompyuterni tayyorlash](#1-kompyuterni-tayyorlash)
2. [Loyihani ishga tushirish](#2-loyihani-ishga-tushirish)
3. [Loyiha xaritasi: qaysi papka nima uchun](#3-loyiha-xaritasi-qaysi-papka-nima-uchun)
4. [Sahifa ochilganda nima bo'ladi](#4-sahifa-ochilganda-nima-boladi)
5. [Mashq: "Mahsulotlar" sahifasini noldan yaratish](#5-mashq-mahsulotlar-sahifasini-noldan-yaratish)
6. [Tez-tez kerak bo'ladigan retseptlar](#6-tez-tez-kerak-boladigan-retseptlar)
7. [Commit qilishdan oldin](#7-commit-qilishdan-oldin)
8. [Ko'p uchraydigan xatolar va yechimi](#8-kop-uchraydigan-xatolar-va-yechimi)
9. [Qilmang! — taqiqlar ro'yxati](#9-qilmang--taqiqlar-royxati)

---

## 1. Kompyuterni tayyorlash

Kerakli dasturlar:

| Dastur  | Versiya           | Tekshirish      | Qayerdan                             |
| ------- | ----------------- | --------------- | ------------------------------------ |
| Node.js | **24 LTS**        | `node -v`       | https://nodejs.org                   |
| pnpm    | package.json'dagi | `pnpm -v`       | Node bilan keladi: `corepack enable` |
| Git     | istalgan          | `git --version` | https://git-scm.com                  |
| VS Code | istalgan          | —               | https://code.visualstudio.com        |

**pnpm'ni yoqish:**

```bash
corepack enable
```

Windows'da `EPERM` xatosi chiqsa (admin huquqi yo'q), shu buyruqni ishlating:

```bash
corepack enable --install-directory "%APPDATA%\npm" pnpm
```

> ⚠️ Bu loyihada **faqat pnpm** ishlatiladi. `npm install` yoki `yarn` ni ishlatmang, aks holda
> paketlar versiyasi buziladi.

**VS Code kengaytmalari.** Loyihani ochganingizda VS Code ularni o'zi taklif qiladi
(`.vscode/extensions.json`). Uchalasini ham o'rnating:

- **Biome** — saqlaganingizda kodni avtomatik formatlaydi va xatolarni ko'rsatadi.
- **Tailwind CSS IntelliSense** — class nomlarini avtomatik to'ldiradi.
- **i18n Ally** — tarjima kalitlari ustida matnning o'zini ko'rsatadi.

---

## 2. Loyihani ishga tushirish

### 2.1. Yuklab olish va o'rnatish

```bash
git clone https://github.com/MuhammadsolihGofurov/next-ts-started-kit.git my-crm
cd my-crm
pnpm install
```

### 2.2. Sozlamalar fayli

`.env.example` dan nusxa olib, `.env.local` deb nomlang:

```bash
cp .env.example .env.local
```

`.env.local` ni oching va mana bunday qiling:

```bash
BACKEND_URL=http://127.0.0.1:4000/api   # hozircha mock backend
COOKIE_SECURE=false                     # lokal http uchun SHART, aks holda login ishlamaydi
NEXT_PUBLIC_APP_NAME=CRM
```

> `.env.local` git'ga **tushmaydi**. Unga parol va maxfiy manzillarni bemalol yozishingiz mumkin.

### 2.3. Ishga tushirish (ikkita terminal)

**1-terminal** — soxta backend. Haqiqiy backend tayyor bo'lmasa ham ishlash imkonini beradi:

```bash
pnpm mock:backend
```

**2-terminal** — frontend:

```bash
pnpm dev
```

Brauzerda http://localhost:8080 ni oching. Login sahifasiga yo'naltirilasiz.

| Login               | Nima ko'radi                                           |
| ------------------- | ------------------------------------------------------ |
| `admin` / `admin`   | hamma narsani                                          |
| `viewer` / `viewer` | Foydalanuvchilar sahifasida "ruxsat yo'q" degan blokni |

✅ Kirib, menyudan **Foydalanuvchilar** ni oching, qidiruvga biror narsa yozib ko'ring, tilni
almashtiring. Bularning hammasi ishlasa, muhit tayyor.

---

## 3. Loyiha xaritasi: qaysi papka nima uchun

Kod yozishdan oldin eng muhim savol — **"bu kod qaysi papkaga yoziladi?"**. Shu jadvaldan
foydalaning:

| Men yozmoqchiman...                                   | Papka / fayl                                      |
| ----------------------------------------------------- | ------------------------------------------------- |
| Yangi **sahifa** (URL)                                | `src/app/[locale]/(app)/<nom>/page.tsx`           |
| Login'siz ochiladigan sahifa                          | `src/app/[locale]/(auth)/<nom>/page.tsx`          |
| Faqat **shu sahifa** ishlatadigan komponent           | o'sha sahifa ichida `_components/`                |
| Faqat **shu sahifa** ishlatadigan hook                | o'sha sahifa ichida `_hooks/`                     |
| **Backend endpoint**'ga so'rov                        | `src/api/<resurs>.ts` (masalan `products.ts`)     |
| Tugma, input, modal kabi **oddiy UI bo'lak**          | `src/components/ui/`                              |
| **2 va undan ortiq sahifa** ishlatadigan blok         | `src/components/shared/`                          |
| Sidebar, header, menyu                                | `src/components/layout/`                          |
| Bir nechta sahifa ishlatadigan **biznes mantiq**      | `src/features/<domen>/` (masalan `features/auth`) |
| Ekranda ko'rinadigan **matn**                         | `src/messages/uz.json`, `ru.json`, `en.json`      |
| Hamma sahifa uchun umumiy **state** (masalan sidebar) | `src/store/`                                      |
| Umumiy hook                                           | `src/hooks/`                                      |
| React'siz **oddiy funksiya** (formatlash, hisob)      | `src/utils/`                                      |
| Sozlama, doimiy son (timeout, sahifa hajmi)           | `src/config/` yoki `src/constants/`               |
| TypeScript turlari (bir nechta joyda ishlatiladigan)  | `src/types/`                                      |
| Rasm, favicon, robots.txt                             | `public/`                                         |

**Tegmang (zarurat bo'lmasa):**

- `src/services/` — HTTP client, BFF, SWR sozlamalari. Bu tayyor infratuzilma.
- `src/middleware.ts`, `src/app/api/` — auth va proxy.
- `src/i18n/` — til sozlamalari.

> 💡 Nomdagi `_` belgisi (`_components`, `_hooks`) Next'ga "bu papka URL emas" deb aytadi.
> `(app)` va `(auth)` kabi qavsli papkalar ham URL'ga qo'shilmaydi: `/uz/products` manzilida
> `(app)` so'zi bo'lmaydi.

---

## 4. Sahifa ochilganda nima bo'ladi

Foydalanuvchi `/uz/products` ni ochganda quyidagilar shu tartibda sodir bo'ladi:

```
1. middleware.ts           → cookie bormi? Yo'q bo'lsa /uz/login ga yo'naltiradi
2. (app)/layout.tsx        → serverda backend'dan /me so'raydi: token haqiqiymi? Kim kirgan?
3. products/page.tsx       → serverda: foydalanuvchida "products.view" ruxsati bormi?
4. products-view.tsx       → brauzerda: ro'yxatni yuklaydi, qidiruv va tugmalarni boshqaradi
5. src/api/products.ts     → /api/backend/products ga so'rov yuboradi
6. api/backend/[...path]   → cookie'dagi tokenni qo'shib, so'rovni haqiqiy backend'ga uzatadi
```

Bundan uchta xulosa chiqadi:

- **Token haqida o'ylamang.** Uni BFF (6-qadam) o'zi qo'shadi. Komponentda token **yo'q** va
  bo'lmasligi kerak.
- **`page.tsx` serverda ishlaydi**: ruxsatni tekshiradi va client komponentni chaqiradi. Interaktiv
  qism (`useState`, `onClick`) `"use client"` yozilgan faylda bo'ladi.
- **Backend 401 qaytarsa**, foydalanuvchi login sahifasiga avtomatik yo'naltiriladi. Buni siz
  yozmaysiz.

---

## 5. Mashq: "Mahsulotlar" sahifasini noldan yaratish

Yangi sahifa ishlaydi: mahsulotlar ro'yxati, qidiruv, sahifalash va yangi mahsulot qo'shish formasi.
Mock backend'da `/products` endpoint'i allaqachon bor, shuning uchun backend'ni kutmasdan
boshlayverasiz.

Yaratiladigan fayllar:

```
src/
├── messages/uz.json, ru.json, en.json        ← 1-qadam (tahrirlash)
├── api/products.ts                           ← 2-qadam (yangi)
├── app/[locale]/(app)/products/
│   ├── page.tsx                              ← 3-qadam
│   ├── loading.tsx                           ← 3-qadam
│   ├── _hooks/use-products-list.ts           ← 4-qadam
│   └── _components/
│       ├── products-view.tsx                 ← 5-qadam
│       ├── products-search.tsx               ← 5-qadam
│       ├── products-table.tsx                ← 5-qadam
│       └── create-product-form.tsx           ← 6-qadam
└── components/layout/nav-items.ts            ← 7-qadam (tahrirlash)
```

> Har doim shu tartibda ishlang: **matnlar → API → sahifa → hook → komponentlar → menyu**. Shunda
> har bir keyingi qadam uchun kerakli narsa oldindan tayyor bo'ladi.

### 1-qadam. Tarjimalar

**Nima uchun birinchi?** Komponentlarda `t("products.title")` yozasiz. Kalit `uz.json` da bo'lmasa,
TypeScript darhol xato beradi.

`src/messages/uz.json` faylida uchta joyni o'zgartiring.

**a)** `"nav"` ichiga menyu nomini qo'shing:

```json
"nav": {
	"dashboard": "Bosh sahifa",
	"users": "Foydalanuvchilar",
	"products": "Mahsulotlar"
},
```

**b)** `"validation"` ichiga yangi xato matnini qo'shing:

```json
"validation": {
	"required": "Majburiy maydon",
	"tooLong": "Juda uzun qiymat",
	"positive": "Qiymat 0 dan katta bo'lishi kerak"
},
```

**c)** Fayl oxiriga, `"users": {...}` dan keyin, vergul qo'yib yangi bo'lim qo'shing:

```json
"products": {
	"title": "Mahsulotlar",
	"columns": { "name": "Nomi", "price": "Narxi", "inStock": "Omborda" },
	"priceValue": "{price} so'm",
	"yes": "Bor",
	"no": "Yo'q",
	"prev": "Oldingi",
	"next": "Keyingi",
	"pageOf": "{page} / {total}",
	"create": {
		"title": "Yangi mahsulot",
		"name": "Nomi",
		"price": "Narxi",
		"inStock": "Omborda bor",
		"submit": "Qo'shish",
		"submitting": "Qo'shilmoqda..."
	}
}
```

Endi **xuddi shu kalitlarni** `ru.json` va `en.json` ga ham qo'shing:

<details>
<summary><b>ru.json</b> uchun matnlar</summary>

```json
"nav":        { ..., "products": "Товары" },
"validation": { ..., "positive": "Значение должно быть больше 0" },
"products": {
	"title": "Товары",
	"columns": { "name": "Название", "price": "Цена", "inStock": "На складе" },
	"priceValue": "{price} сум",
	"yes": "Есть",
	"no": "Нет",
	"prev": "Назад",
	"next": "Вперёд",
	"pageOf": "{page} / {total}",
	"create": {
		"title": "Новый товар",
		"name": "Название",
		"price": "Цена",
		"inStock": "Есть на складе",
		"submit": "Добавить",
		"submitting": "Добавление..."
	}
}
```

</details>

<details>
<summary><b>en.json</b> uchun matnlar</summary>

```json
"nav":        { ..., "products": "Products" },
"validation": { ..., "positive": "Value must be greater than 0" },
"products": {
	"title": "Products",
	"columns": { "name": "Name", "price": "Price", "inStock": "In stock" },
	"priceValue": "{price} UZS",
	"yes": "Yes",
	"no": "No",
	"prev": "Previous",
	"next": "Next",
	"pageOf": "{page} / {total}",
	"create": {
		"title": "New product",
		"name": "Name",
		"price": "Price",
		"inStock": "In stock",
		"submit": "Add",
		"submitting": "Adding..."
	}
}
```

</details>

✅ **Tekshiring:** `pnpm test`. Biror faylda kalit esdan chiqqan bo'lsa, test aynan qaysi kalit
yetishmayotganini aytadi.

> `{price}`, `{page}` — o'zgaruvchilar. Kodda ular shunday to'ldiriladi:
> `t("pageOf", { page: 2, total: 5 })` → `2 / 5`.

### 2-qadam. API modul — `src/api/products.ts`

**Nima uchun?** Backend bilan bog'liq hamma narsa shu bitta faylda turadi: ma'lumot turi, URL,
so'rov funksiyasi va hook. Komponentlar `http` yoki `fetch` ni to'g'ridan-to'g'ri chaqirmaydi,
faqat shu fayldagi hook'larni ishlatadi.

```ts
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import type { ApiError } from "@/services/http/api-error";
import { http } from "@/services/http/client";
import type { ListParams, Paginated } from "@/types/api";
import { type RawPaginated, toPaginated } from "@/utils/to-paginated";

// 1. Backend qaytaradigan ma'lumot shakli
export interface Product {
	id: number;
	name: string;
	price: number;
	in_stock: boolean;
}

// 2. Ro'yxat parametrlari (page, per_page, search) va yaratish so'rovi tanasi
export type ProductsListParams = ListParams;

export type CreateProductBody = {
	name: string;
	price: number;
	in_stock: boolean;
};

// 3. URL va SWR kaliti (kalitda BARCHA parametrlar bo'lishi shart)
export const productsUrl = "/products" as const;
export const productsKey = (params: ProductsListParams) => [productsUrl, params] as const;

// 4. Fetcher'lar — backend'ga so'rov yuboradigan oddiy funksiyalar
export const getProducts = async (params: ProductsListParams) =>
	toPaginated(await http.get<RawPaginated<Product>>(productsUrl, { params }));

export const createProduct = (body: CreateProductBody) =>
	http.post<{ data: Product }>(productsUrl, { json: body });

// 5. Hook'lar — komponentlar faqat shularni ishlatadi
export const useProducts = (params: ProductsListParams) =>
	useSWR<Paginated<Product>, ApiError, ReturnType<typeof productsKey>>(
		productsKey(params),
		([, keyParams]) => getProducts(keyParams)
	);

export const useCreateProduct = () =>
	useSWRMutation<{ data: Product }, ApiError, typeof productsUrl, CreateProductBody>(
		productsUrl,
		(_key, { arg }) => createProduct(arg),
		{ revalidate: false, populateCache: false }
	);
```

Bu fayldagi muhim narsalar:

- **`http`** so'rovni `/api/backend/products` ga yuboradi, u yerdan BFF uni backend'ga uzatadi.
  Manzilning boshini (`BACKEND_URL`) yozmaysiz.
- **`toPaginated`** backend javobining shakli qanday bo'lishidan qat'i nazar (Laravel paginator,
  `{ data, meta }` yoki oddiy massiv), uni bir xil `{ items, page, pageCount, total }` shakliga
  keltiradi.
- **Kalit `[url, params]`.** `params` o'zgarsa (boshqa sahifa yoki qidiruv), SWR so'rovni
  avtomatik qayta yuboradi.

### 3-qadam. Sahifa — `page.tsx` va `loading.tsx`

`src/app/[locale]/(app)/products/` papkasini yarating.

**`page.tsx`** serverda ishlaydi. Uning vazifasi uchta: sarlavha qo'yish, ruxsatni tekshirish va
client komponentni chaqirish.

```tsx
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ForbiddenState } from "@/components/shared/forbidden-state";
import { getSession } from "@/features/auth/server/get-session";
import { hasPermission } from "@/features/auth/session";
import { type LocaleParams, resolveLocale } from "@/i18n/locale-params";
import { ProductsView } from "./_components/products-view";

interface ProductsPageProps {
	params: LocaleParams;
}

// Brauzer tab'idagi sarlavha
export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
	const locale = await resolveLocale(params);
	const t = await getTranslations({ locale, namespace: "products" });
	return { title: t("title") };
}

export default async function ProductsPage({ params }: ProductsPageProps) {
	const locale = await resolveLocale(params);
	setRequestLocale(locale);

	// Ruxsat yo'q bo'lsa — sahifa o'rniga "ruxsat yo'q" bloki
	const session = await getSession();
	if (!hasPermission(session, "products.view")) return <ForbiddenState />;

	return (
		<Suspense fallback={null}>
			<ProductsView />
		</Suspense>
	);
}
```

**`loading.tsx`** — sahifa yuklanguncha ko'rinadigan "skeleton":

```tsx
export default function ProductsLoading() {
	return <div className="h-64 animate-pulse rounded-md bg-muted/10" />;
}
```

> ❓ **`<Suspense>` nima uchun kerak?** `ProductsView` URL'dagi parametrlarni (`?page=2`) o'qiydi.
> Next bunday komponentni `<Suspense>` ichida bo'lishini talab qiladi. Usiz `pnpm build` xato
> beradi.
>
> ❓ **`getSession()` ni ikki marta chaqirsa bo'ladimi?** Bo'ladi. Layout ham uni chaqiradi, lekin u
> keshlangan, backend'ga bitta so'rov ketadi.

### 4-qadam. Data hook — `_hooks/use-products-list.ts`

**Nima uchun alohida hook?** Komponent faqat ko'rinish bilan shug'ullanishi kerak. "URL'dan
parametrni o'qish, backend'dan ma'lumot olish" mantiqi hook'da turadi. Shunda komponent kichik va
tushunarli bo'ladi.

```ts
import type { z } from "zod";
import { type Product, useProducts } from "@/api/products";
import { listParamsSchema } from "@/constants/search-params";
import { useSearchState } from "@/hooks/use-search-state";

export type ProductsSearch = z.infer<typeof listParamsSchema>;

// Har renderda yangi [] yaratilmasin — komponent keraksiz qayta chizilmaydi
const EMPTY_PRODUCTS: Product[] = [];

export const useProductsList = () => {
	// URL'dagi ?page=2&search=... ni o'qiydi va yozadi
	const [params, setParams] = useSearchState(listParamsSchema);

	const { data, error, isLoading, isValidating, mutate } = useProducts({
		page: params.page,
		per_page: params.per_page,
		search: params.search || undefined
	});

	return {
		params,
		setParams,
		products: data?.items ?? EMPTY_PRODUCTS,
		pageCount: data?.pageCount ?? 1,
		error,
		isLoading,
		isValidating,
		retry: () => mutate()
	};
};
```

- **`useSearchState`** — filtr, sahifa va qidiruv `useState` da emas, **URL'da** saqlanadi.
  Foydalanuvchi havolani nusxalab boshqaga yuborsa, o'sha filtr bilan ochiladi. Sahifa yangilansa
  ham filtr yo'qolmaydi.
- **`listParamsSchema`** URL'dagi noto'g'ri qiymatlarni (`?page=abc`, `?per_page=99999`) xavfsiz
  default qiymatga qaytaradi.
- **`isLoading`** — birinchi yuklanish. **`isValidating`** — keyingi yangilanishlar. Bunda eski
  ma'lumot ekranda qoladi.

### 5-qadam. Komponentlar

**`_components/products-view.tsx`** — sahifaning "kirish nuqtasi". Tepasidagi `"use client"` **faqat
shu faylda** yoziladi. U import qilgan boshqa komponentlar ham avtomatik client bo'ladi.

```tsx
"use client";

import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/shared/error-state";
import { Can } from "@/features/auth/components/can";
import { useErrorMessage } from "@/hooks/use-error-message";
import { useProductsList } from "../_hooks/use-products-list";
import { CreateProductForm } from "./create-product-form";
import { ProductsSearch } from "./products-search";
import { ProductsTable } from "./products-table";

export const ProductsView = () => {
	const t = useTranslations("products");
	const getErrorMessage = useErrorMessage();
	const list = useProductsList();

	if (list.error && list.products.length === 0) {
		return <ErrorState message={getErrorMessage(list.error)} onRetry={list.retry} />;
	}

	const { page } = list.params;

	return (
		<section className="grid gap-4">
			<h1 className="font-semibold text-xl">{t("title")}</h1>

			<Can permission="products.create">
				<CreateProductForm />
			</Can>

			<ProductsSearch
				value={list.params.search}
				onSearch={(search) => list.setParams({ search, page: 1 })}
			/>

			<ProductsTable
				products={list.products}
				isLoading={list.isLoading}
				isValidating={list.isValidating}
			/>

			<div className="flex items-center gap-3 text-sm">
				<button
					type="button"
					disabled={page <= 1}
					onClick={() => list.setParams({ page: page - 1 })}
					className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50">
					{t("prev")}
				</button>
				<span>{t("pageOf", { page, total: list.pageCount })}</span>
				<button
					type="button"
					disabled={page >= list.pageCount}
					onClick={() => list.setParams({ page: page + 1 })}
					className="rounded-md border border-border px-3 py-1.5 disabled:opacity-50">
					{t("next")}
				</button>
			</div>
		</section>
	);
};
```

**`_components/products-search.tsx`** — qidiruv maydoni. Har bir harf bosilganda emas,
foydalanuvchi yozishni to'xtatgandan keyin bir marta so'rov yuboradi:

```tsx
import { useTranslations } from "next-intl";
import { useState } from "react";
import { SEARCH_DEBOUNCE_MS } from "@/config/app";
import { useDebouncedCallback } from "@/hooks/use-debounced-callback";

interface ProductsSearchProps {
	value: string;
	onSearch: (value: string) => void;
}

export const ProductsSearch = ({ value, onSearch }: ProductsSearchProps) => {
	const t = useTranslations("common");
	const [text, setText] = useState(value);

	// Foydalanuvchi yozishni to'xtatgandan 400 ms keyin bir marta so'rov ketadi
	const debouncedSearch = useDebouncedCallback(onSearch, SEARCH_DEBOUNCE_MS);

	return (
		<input
			type="search"
			value={text}
			onChange={(event) => {
				setText(event.target.value);
				debouncedSearch(event.target.value);
			}}
			placeholder={t("search")}
			aria-label={t("search")}
			className="h-9 w-64 rounded-md border border-border bg-background px-3 text-sm"
		/>
	);
};
```

**`_components/products-table.tsx`** — jadval. Narx `useFormatter` bilan formatlanadi
(`12000` → `12 000`):

```tsx
import { useFormatter, useTranslations } from "next-intl";
import type { Product } from "@/api/products";
import { cn } from "@/utils/cn";

interface ProductsTableProps {
	products: Product[];
	isLoading: boolean;
	isValidating: boolean;
}

export const ProductsTable = ({ products, isLoading, isValidating }: ProductsTableProps) => {
	const t = useTranslations("products");
	const tCommon = useTranslations("common");
	const format = useFormatter(); // sonlar va sanalarni tilga mos formatlaydi

	if (isLoading) return <p className="text-muted text-sm">{tCommon("loading")}</p>;
	if (products.length === 0) return <p className="text-muted text-sm">{tCommon("noData")}</p>;

	return (
		<div
			className={cn(
				"overflow-x-auto rounded-md border border-border",
				isValidating && "opacity-60"
			)}>
			<table className="w-full text-left text-sm">
				<thead className="border-border border-b">
					<tr>
						<th className="px-3 py-2 font-medium">{t("columns.name")}</th>
						<th className="px-3 py-2 font-medium">{t("columns.price")}</th>
						<th className="px-3 py-2 font-medium">{t("columns.inStock")}</th>
					</tr>
				</thead>
				<tbody>
					{products.map((product) => (
						<tr key={product.id} className="border-border border-b last:border-0">
							<td className="px-3 py-2">{product.name}</td>
							<td className="px-3 py-2">
								{t("priceValue", { price: format.number(product.price) })}
							</td>
							<td className="px-3 py-2">{product.in_stock ? t("yes") : t("no")}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
};
```

> 💡 `cn(...)` — class'larni shart bilan birlashtiradi: `isValidating` `true` bo'lsa,
> `opacity-60` qo'shiladi.

### 6-qadam. Yaratish formasi — `_components/create-product-form.tsx`

Forma quyidagilarni ko'rsatadi:

1. **zod schema** — maydonlar qoidalari. Xato matni bu yerda `validation.*` tarjima **kaliti**
   sifatida yoziladi (`"required"`, `"positive"`).
2. **react-hook-form** — formani boshqaradi.
3. Backend **422** qaytarsa (masalan "bunday nom bor"), `applyServerErrors` xatoni kerakli maydon
   ostiga yozadi.
4. Muvaffaqiyatli bo'lsa, `invalidate(productsUrl)` ro'yxatni yangilaydi.

```tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { productsUrl, useCreateProduct } from "@/api/products";
import { FormFieldError } from "@/components/shared/form-field-error";
import { useErrorMessage } from "@/hooks/use-error-message";
import { ApiError } from "@/services/http/api-error";
import { invalidate } from "@/services/swr/invalidate";
import { applyServerErrors } from "@/utils/apply-server-errors";

// Xato matnlari — messages/*.json dagi "validation" kalitlari
const createProductSchema = z.object({
	name: z.string().trim().min(1, "required").max(100, "tooLong"),
	price: z.number({ error: "required" }).positive("positive"),
	in_stock: z.boolean()
});

type CreateProductValues = z.infer<typeof createProductSchema>;

// Backend 422 qaytarsa, xato shu maydonlar ostida ko'rinadi
const FIELDS = ["name", "price", "in_stock"] as const;

export const CreateProductForm = () => {
	const t = useTranslations("products.create");
	const getErrorMessage = useErrorMessage();
	const { trigger } = useCreateProduct();

	const {
		register,
		handleSubmit,
		setError,
		reset,
		formState: { errors, isSubmitting }
	} = useForm<CreateProductValues>({
		resolver: zodResolver(createProductSchema),
		defaultValues: { name: "", in_stock: true }
	});

	const onSubmit = async (values: CreateProductValues) => {
		try {
			await trigger(values);
		} catch (error) {
			if (error instanceof ApiError && applyServerErrors(error, setError, FIELDS)) return;
			setError("root", { type: "server", message: getErrorMessage(error) });
			return;
		}
		reset(); // formani tozalash
		await invalidate(productsUrl); // ro'yxatni yangilash
	};

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			noValidate
			className="grid max-w-md gap-3 rounded-md border border-border p-4">
			<h2 className="font-medium">{t("title")}</h2>

			<label className="grid gap-1 text-sm">
				{t("name")}
				<input
					className="h-9 rounded-md border border-border bg-background px-3"
					{...register("name")}
				/>
				<FormFieldError error={errors.name} />
			</label>

			<label className="grid gap-1 text-sm">
				{t("price")}
				<input
					type="number"
					className="h-9 rounded-md border border-border bg-background px-3"
					{...register("price", { valueAsNumber: true })}
				/>
				<FormFieldError error={errors.price} />
			</label>

			<label className="flex items-center gap-2 text-sm">
				<input type="checkbox" {...register("in_stock")} />
				{t("inStock")}
			</label>

			<FormFieldError error={errors.root} />

			<button
				type="submit"
				disabled={isSubmitting}
				className="h-9 rounded-md bg-primary text-primary-foreground disabled:opacity-60">
				{isSubmitting ? t("submitting") : t("submit")}
			</button>
		</form>
	);
};
```

> ❓ **Nega bu faylda `"use client"` yo'q?** Uni `products-view.tsx` import qiladi, u esa allaqachon
> client. `"use client"` faqat server komponentdan chaqiriladigan **kirish** faylida yoziladi.
>
> ❓ **`valueAsNumber` nima?** Input qiymatni har doim matn sifatida beradi (`"12000"`).
> `valueAsNumber` uni songa aylantiradi (`12000`).

### 7-qadam. Menyuga qo'shish

`src/components/layout/nav-items.ts` faylini oching.

```ts
// 1) importga Package ikonkasini qo'shing
import { LayoutDashboard, type LucideIcon, Package, Users } from "lucide-react";

// 2) NAV_ITEMS ro'yxatining oxiriga yangi qator qo'shing
export const NAV_ITEMS: readonly NavItem[] = [
	{ href: "/", labelKey: "dashboard", icon: LayoutDashboard },
	{ href: "/users", labelKey: "users", icon: Users, permission: "users.view" },
	{ href: "/products", labelKey: "products", icon: Package, permission: "products.view" }
];
```

- `href` — locale'siz yoziladi (`/products`, `/uz/products` emas). Til prefiksi avtomatik qo'shiladi.
- `labelKey` — `messages/*.json` dagi `nav.products` kaliti.
- `permission` — ruxsati yo'q foydalanuvchi menyuda bu bandni ko'rmaydi.
- Boshqa ikonkalarni https://lucide.dev/icons dan topasiz.

### 8-qadam. Tekshirish

```bash
pnpm lint:fix     # formatlash va kichik xatolarni avtomatik tuzatadi
pnpm typecheck    # TypeScript xatolari
pnpm test         # testlar (tarjimalar mosligi ham)
```

Brauzerda quyidagilarni tekshiring:

| Tekshiring                            | Kutilgan natija                                         |
| ------------------------------------- | ------------------------------------------------------- |
| `admin` bilan menyuda **Mahsulotlar** | ro'yxat, forma, sahifalash ko'rinadi                    |
| "Keyingi" tugmasi                     | URL `?page=2` bo'ladi, ro'yxat almashadi                |
| Qidiruvga `5` deb yozish              | faqat mos mahsulotlar qoladi                            |
| Formani bo'sh yuborish                | maydonlar ostida "Majburiy maydon"                      |
| Nomi `Mahsulot 1` bilan qo'shish      | backend'dan: "Bunday nomli mahsulot allaqachon mavjud." |
| Yangi nom bilan qo'shish              | forma tozalanadi, mahsulot ro'yxat boshida              |
| Tilni **Русский** ga almashtirish     | hamma matn ruschaga o'tadi                              |
| `viewer` bilan kirish                 | ro'yxat bor, **forma yo'q**                             |

🎉 Tayyor! Yangi sahifa uchun shu 8 qadamni takrorlaysiz. Eng tez yo'li — `products` papkasini
nusxalab, nomlarini almashtirish.

---

## 6. Tez-tez kerak bo'ladigan retseptlar

### Boshqa sahifaga havola / o'tish

```tsx
import { Link, useRouter } from "@/i18n/navigation"; // ⚠️ next/link EMAS

<Link href="/products">Mahsulotlar</Link>; // → /uz/products

const router = useRouter();
router.push("/products?page=2");
```

Serverda (`page.tsx` ichida):

```tsx
import { redirect } from "@/i18n/navigation";

redirect({ href: "/", locale });
```

### Sana va sonni formatlash

```tsx
// Client komponentda
const format = useFormatter();
format.dateTime(new Date(item.created_at), { dateStyle: "medium" }); // 22-dek, 2026
format.number(1500000); // 1 500 000

// Server komponentda
import { getFormatter } from "next-intl/server";
const format = await getFormatter();
```

> Sanani `new Date().toLocaleDateString()` bilan formatlamang. Server va brauzerda natija har xil
> chiqib, "hydration" xatosi beradi.

### Ruxsatga qarab ko'rsatish / yashirish

```tsx
import { Can } from "@/features/auth/components/can";

<Can permission="products.delete">
	<button type="button">O'chirish</button>
</Can>;
```

Kod ichida tekshirish:

```tsx
import { usePermissions } from "@/features/auth/hooks/use-permissions";

const { can } = usePermissions();
if (can("products.delete")) { ... }
```

Serverda (`page.tsx` da) tekshirish:

```tsx
const session = await getSession();
hasPermission(session, "products.view");
```

> ⚠️ `<Can>` faqat tugmani **yashiradi**. Haqiqiy himoya backend'da bo'lishi shart (u 403
> qaytaradi).

### Joriy foydalanuvchi ma'lumoti

```tsx
import { useSession } from "@/features/auth/hooks/use-session";

const { data: session } = useSession();
session?.user.fullName;
```

### O'chirish va tahrirlash

`src/api/products.ts` ga qo'shing:

```ts
export const updateProduct = (id: number, body: CreateProductBody) =>
	http.put<{ data: Product }>(`${productsUrl}/${id}`, { json: body });

export const deleteProduct = (id: number) => http.delete<null>(`${productsUrl}/${id}`);
```

Komponentda ishlatish:

```tsx
await deleteProduct(product.id);
await invalidate(productsUrl); // ro'yxatni yangilashni unutmang!
```

### Fayl yuklash (progress bilan)

```tsx
import { uploadWithProgress } from "@/services/http/upload";
import { toFormData } from "@/utils/to-form-data";

const [percent, setPercent] = useState(0);

const formData = toFormData({ title: "Hisobot", file }); // file — input'dan olingan File
await uploadWithProgress<{ data: { id: number } }>("/documents", formData, {
	onProgress: setPercent
});
```

> **Laravel uchun:** faylni `PUT` bilan yuborib bo'lmaydi. `POST` ishlating va formaga
> `formData.append("_method", "PUT")` qo'shing.

### Login'siz ochiladigan sahifa (masalan "Parolni tiklash")

1. Faylni yarating: `src/app/[locale]/(auth)/forgot-password/page.tsx`.
2. Yo'lni `src/config/auth.ts` dagi `PUBLIC_PATHS` ga qo'shing: `"/forgot-password"` (u allaqachon
   bor).

### Hamma sahifa uchun umumiy state (Zustand)

`src/store/ui.ts` namuna sifatida turibdi. Yangi store shunday yoziladi:

```ts
// src/store/cart.ts
import { create } from "zustand";

interface CartStore {
	items: number[];
	actions: {
		add: (id: number) => void;
		clear: () => void;
	};
}

export const useCartStore = create<CartStore>()((set) => ({
	items: [],
	actions: {
		add: (id) => set((state) => ({ items: [...state.items, id] })),
		clear: () => set({ items: [] })
	}
}));

export const useCartItems = () => useCartStore((state) => state.items);
export const useCartActions = () => useCartStore((state) => state.actions);
```

> Backend'dan kelgan ma'lumotni (ro'yxat, kartochka) store'ga **yozmang**. U SWR'da turadi.
> Zustand faqat UI holati uchun: sidebar ochiqmi, tanlangan tab va hokazo.

### O'zingizning UI komponentingiz (Button)

```tsx
// src/components/ui/button.tsx
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

type ButtonVariant = "primary" | "outline";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
	primary: "bg-primary text-primary-foreground",
	outline: "border border-border"
};

export const Button = ({ variant = "primary", className, ...props }: ButtonProps) => (
	<button
		type="button"
		{...props}
		className={cn(
			"inline-flex h-9 items-center justify-center rounded-md px-3 text-sm disabled:opacity-60",
			VARIANT_CLASSES[variant],
			className
		)}
	/>
);
```

Ishlatish: `<Button variant="outline" onClick={...}>Bekor qilish</Button>`. Submit tugmasi uchun:
`<Button type="submit">`.

### Ranglar

Rangni HEX bilan qattiq yozmang (`bg-[#1a6e56]`). Tayyor nomlardan foydalaning, ular yorug' va
qorong'i temada o'zi almashadi:

| Class                                    | Vazifasi               |
| ---------------------------------------- | ---------------------- |
| `bg-background` / `text-foreground`      | asosiy fon va matn     |
| `bg-primary` / `text-primary-foreground` | asosiy tugma           |
| `text-muted`                             | ikkinchi darajali matn |
| `border-border`                          | chegara                |
| `text-danger`                            | xato                   |

Yangi rang qo'shish uchun uni `src/app/globals.css` ga (`:root` va `.dark` ichiga) va
`tailwind.config.ts` ga yozing.

### Og'ir kutubxona (grafik, Excel, PDF)

Bunday kutubxonalarni oddiy `import` bilan ulamang, aks holda hamma sahifa sekinlashadi.
Faqat kerak bo'lganda yuklang:

```tsx
// Komponent — client faylda
import dynamic from "next/dynamic";

const SalesChart = dynamic(() => import("./sales-chart").then((m) => m.SalesChart), {
	ssr: false,
	loading: () => <p>...</p>
});

// Funksiya — tugma bosilganda
const handleExport = async () => {
	const { exportToExcel } = await import("@/features/export/excel");
	await exportToExcel(rows);
};
```

### Backend'ga moslash (yangi loyiha boshida bir marta)

| Nima                                  | Qayerda                                     |
| ------------------------------------- | ------------------------------------------- |
| Login / logout / me yo'llari          | `src/config/auth.ts` → `BACKEND_AUTH_PATHS` |
| Cookie nomi va muddati                | `src/config/auth.ts`                        |
| `/me` javobi shakli (user, ruxsatlar) | `src/features/auth/session.ts` → `meSchema` |
| Ro'yxat javobi shakli (paginatsiya)   | `src/utils/to-paginated.ts`                 |
| Sahifa hajmlari, qidiruv kechikishi   | `src/config/app.ts`                         |

---

## 7. Commit qilishdan oldin

Har safar shu uchtasini ishga tushiring:

```bash
pnpm lint:fix && pnpm typecheck && pnpm test
```

Git hook'lar ham avtomatik ishlaydi:

- **commit** paytida Biome kodni formatlaydi.
- **push** paytida typecheck va testlar ishlaydi. Xato bo'lsa push **to'xtaydi**.

Tekshiruv ro'yxati:

- [ ] Ekrandagi hamma matn `t(...)` orqali va **uchala** tilda bor.
- [ ] Ichki havolalar `@/i18n/navigation` dan olingan.
- [ ] Mutation'dan (qo'shish, o'zgartirish, o'chirish) keyin `invalidate(url)` chaqirilgan.
- [ ] `any`, `@ts-ignore`, `console.log` qolmagan.
- [ ] Komponent 200 qatordan oshmagan (oshsa — bo'lib chiqing).
- [ ] Yangi kutubxona qo'shgan bo'lsangiz, `pnpm analyze` bilan bundle hajmini tekshirgansiz.

Git ish tartibi:

```bash
git checkout -b feature/products      # main'da to'g'ridan-to'g'ri ishlamang
git add .
git commit -m "feat: add products page"
git push -u origin feature/products   # keyin Pull Request oching
```

---

## 8. Ko'p uchraydigan xatolar va yechimi

| Xato / holat                                                 | Sababi                                                                             | Yechim                                                                |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Login muvaffaqiyatli, lekin yana login sahifasiga qaytaradi  | Lokal http'da `COOKIE_SECURE=true`                                                 | `.env.local` da `COOKIE_SECURE=false`, serverni qayta ishga tushiring |
| Login'dan keyin "Qayta urinish" sahifasi                     | Backend ishlamayapti yoki `BACKEND_URL` noto'g'ri                                  | `pnpm mock:backend` ishlayaptimi? `.env.local` ni tekshiring          |
| `useSearchParams() should be wrapped in a suspense boundary` | Komponent `<Suspense>` ichida emas                                                 | `page.tsx` da `<Suspense>` bilan o'rang (3-qadam)                     |
| `Hydration failed...`                                        | Render paytida `window`, `localStorage`, `Date.now()`, `Math.random()` ishlatilgan | Ularni `useEffect` yoki event handler ichiga ko'chiring               |
| `t("...")` ostida qizil chiziq                               | Kalit `uz.json` da yo'q                                                            | Kalitni qo'shing                                                      |
| `pnpm test` — `ru.json kalitlari uz.json bilan bir xil`      | Kalit faqat bitta tilga qo'shilgan                                                 | Uchala faylga qo'shing                                                |
| `You're importing a component that needs "server-only"`      | Client komponent server faylini import qilgan                                      | Server ma'lumotini `page.tsx` da olib, props orqali bering            |
| `Type 'Promise<{ locale: string }>' is not assignable...`    | `params` turi noto'g'ri yozilgan                                                   | `params: LocaleParams` va `resolveLocale(params)`                     |
| `POST /api/backend/...` → 403 Forbidden                      | So'rov boshqa domendan yoki `fetch` bilan qo'lda yuborilgan                        | `src/api/*` dagi `http` ni ishlating                                  |
| Ro'yxat qo'shgandan keyin yangilanmaydi                      | `invalidate` chaqirilmagan                                                         | `await invalidate(productsUrl)`                                       |
| Tugma hamma tilda bir xil matn                               | Matn qattiq yozilgan                                                               | `t("...")` ga o'tkazing                                               |
| Commit qabul qilinmadi (lefthook)                            | Lint xatosi                                                                        | `pnpm lint:fix`, keyin qayta commit                                   |
| `pnpm: command not found`                                    | pnpm o'rnatilmagan                                                                 | 1-bo'lim: `corepack enable`                                           |
| Windows'da `BUILD_STANDALONE=true pnpm build` → `EPERM`      | pnpm symlink'lari                                                                  | Standalone faqat Linux/CI'da. Lokal uchun oddiy `pnpm build`          |

---

## 9. Qilmang! — taqiqlar ro'yxati

| ❌ Qilmang                                         | ✅ O'rniga                                              |
| -------------------------------------------------- | ------------------------------------------------------- |
| `import Link from "next/link"`                     | `import { Link } from "@/i18n/navigation"`              |
| Tokenni `localStorage`, state yoki konsolga yozish | Token bilan umuman ishlamaysiz, uni BFF qo'shadi        |
| Komponentda `fetch("https://api...")`              | `src/api/<resurs>.ts` dagi hook                         |
| Matnni qattiq yozish: `<h1>Mahsulotlar</h1>`       | `<h1>{t("title")}</h1>`                                 |
| Filtr va sahifa raqamini `useState` da saqlash     | `useSearchState` (URL'da)                               |
| Backend ma'lumotini Zustand'ga yozish              | SWR (`src/api/*`)                                       |
| `page.tsx` ga `"use client"` yozish                | Interaktiv qismni `_components/*-view.tsx` ga chiqaring |
| `any`, `@ts-ignore`, `!` (non-null)                | To'g'ri tur yozing                                      |
| `arr.toSorted()`, `Object.groupBy()`               | `[...arr].sort()`, `reduce` (eski brauzerlar)           |
| Maxfiy qiymatni `NEXT_PUBLIC_` bilan nomlash       | `NEXT_PUBLIC_` faqat ochiq qiymatlar uchun              |
| `redirect()` ni `try/catch` ichida chaqirish       | `try/catch` dan tashqarida chaqiring                    |
| `npm install` / `yarn add`                         | `pnpm add <paket>`                                      |

Savol bo'lsa, avval `src/app/[locale]/(app)/users/` dagi tayyor namunaga qarang. U shu
qo'llanmadagi qoidalar bo'yicha yozilgan.
