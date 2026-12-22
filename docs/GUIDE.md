# Usage Guide

**English** · [O'zbekcha](./GUIDE.uz.md) · [← README](../README.md)

This guide is for developers who are new to the project. Read it **in order** and do each step
yourself. By the end you will have built a complete, working page from scratch: a list with search,
pagination and a form for adding new records.

> Basic knowledge of Next.js, React and TypeScript is enough. Everything else is explained here.

---

## Contents

1. [Set up your computer](#1-set-up-your-computer)
2. [Run the project](#2-run-the-project)
3. [Project map: which folder is for what](#3-project-map-which-folder-is-for-what)
4. [What happens when a page opens](#4-what-happens-when-a-page-opens)
5. [Exercise: build a "Products" page from scratch](#5-exercise-build-a-products-page-from-scratch)
6. [Common recipes](#6-common-recipes)
7. [Before you commit](#7-before-you-commit)
8. [Common errors and fixes](#8-common-errors-and-fixes)
9. [Don't! — the list of rules](#9-dont--the-list-of-rules)

---

## 1. Set up your computer

What you need:

| Tool    | Version           | Check           | Where                              |
| ------- | ----------------- | --------------- | ---------------------------------- |
| Node.js | **24 LTS**        | `node -v`       | https://nodejs.org                 |
| pnpm    | from package.json | `pnpm -v`       | ships with Node: `corepack enable` |
| Git     | any               | `git --version` | https://git-scm.com                |
| VS Code | any               | —               | https://code.visualstudio.com      |

**Enable pnpm:**

```bash
corepack enable
```

On Windows, if you get an `EPERM` error (no admin rights), run this instead:

```bash
corepack enable --install-directory "%APPDATA%\npm" pnpm
```

> ⚠️ This project uses **pnpm only**. Do not run `npm install` or `yarn`, or package versions will
> get out of sync.

**VS Code extensions.** VS Code suggests them when you open the project
(`.vscode/extensions.json`). Install all three:

- **Biome** — formats code on save and highlights problems.
- **Tailwind CSS IntelliSense** — autocompletes class names.
- **i18n Ally** — shows the actual text above translation keys.

---

## 2. Run the project

### 2.1. Clone and install

```bash
git clone https://github.com/MuhammadsolihGofurov/next-ts-started-kit.git my-crm
cd my-crm
pnpm install
```

### 2.2. Settings file

Copy `.env.example` to a new file called `.env.local`:

```bash
cp .env.example .env.local
```

Open `.env.local` and set:

```bash
BACKEND_URL=http://127.0.0.1:4000/api   # the mock backend for now
COOKIE_SECURE=false                     # REQUIRED on local http, or login won't work
NEXT_PUBLIC_APP_NAME=CRM
```

> `.env.local` is **not** committed to git. It is safe to put passwords and private URLs there.

### 2.3. Start it (two terminals)

**Terminal 1** — a fake backend, so you can work before the real backend is ready:

```bash
pnpm mock:backend
```

**Terminal 2** — the frontend:

```bash
pnpm dev
```

Open http://localhost:8080 in the browser. You will be redirected to the login page.

| Login               | What you see                          |
| ------------------- | ------------------------------------- |
| `admin` / `admin`   | everything                            |
| `viewer` / `viewer` | a "no access" block on the Users page |

✅ Log in, open **Users** from the menu, type in the search box and switch the language. If all of
that works, your setup is ready.

---

## 3. Project map: which folder is for what

Before writing code, the most important question is **"which folder does this code go in?"**. Use
this table:

| I want to write...                                    | Folder / file                                   |
| ----------------------------------------------------- | ----------------------------------------------- |
| A new **page** (URL)                                  | `src/app/[locale]/(app)/<name>/page.tsx`        |
| A page that opens without login                       | `src/app/[locale]/(auth)/<name>/page.tsx`       |
| A component used by **this page only**                | `_components/` inside that page's folder        |
| A hook used by **this page only**                     | `_hooks/` inside that page's folder             |
| A request to a **backend endpoint**                   | `src/api/<resource>.ts` (e.g. `products.ts`)    |
| A **basic UI piece** like a button, input or modal    | `src/components/ui/`                            |
| A block used by **2 or more pages**                   | `src/components/shared/`                        |
| Sidebar, header, menu                                 | `src/components/layout/`                        |
| **Business logic** used by several pages              | `src/features/<domain>/` (e.g. `features/auth`) |
| **Text** shown on screen                              | `src/messages/uz.json`, `ru.json`, `en.json`    |
| **State** shared by all pages (e.g. sidebar)          | `src/store/`                                    |
| A shared hook                                         | `src/hooks/`                                    |
| A **plain function** without React (formatting, math) | `src/utils/`                                    |
| A setting or constant (timeout, page size)            | `src/config/` or `src/constants/`               |
| TypeScript types used in several places               | `src/types/`                                    |
| Images, favicon, robots.txt                           | `public/`                                       |

**Don't touch (unless you really need to):**

- `src/services/` — the HTTP client, BFF and SWR settings. This is ready-made infrastructure.
- `src/middleware.ts`, `src/app/api/` — auth and the proxy.
- `src/i18n/` — language settings.

> 💡 A leading `_` in a folder name (`_components`, `_hooks`) tells Next "this is not a URL".
> Folders in parentheses like `(app)` and `(auth)` are not part of the URL either: the address is
> `/uz/products`, with no `(app)` in it.

---

## 4. What happens when a page opens

When a user opens `/uz/products`, these steps happen in order:

```
1. middleware.ts           → is there a cookie? If not, redirect to /uz/login
2. (app)/layout.tsx        → on the server, asks the backend /me: is the token valid? Who is it?
3. products/page.tsx       → on the server: does the user have the "products.view" permission?
4. products-view.tsx       → in the browser: loads the list, handles search and buttons
5. src/api/products.ts     → sends a request to /api/backend/products
6. api/backend/[...path]   → adds the token from the cookie and forwards it to the real backend
```

Three takeaways:

- **Don't think about the token.** The BFF (step 6) adds it. Components do **not** have the token,
  and must not.
- **`page.tsx` runs on the server.** It checks the permission and renders the client component. The
  interactive part (`useState`, `onClick`) lives in a file marked `"use client"`.
- **If the backend returns 401**, the user is redirected to login automatically. You don't write
  that code.

---

## 5. Exercise: build a "Products" page from scratch

The finished page has a product list, search, pagination and a form for adding a product. The mock
backend already has a `/products` endpoint, so you can start without waiting for the backend.

Files you will create:

```
src/
├── messages/uz.json, ru.json, en.json        ← step 1 (edit)
├── api/products.ts                           ← step 2 (new)
├── app/[locale]/(app)/products/
│   ├── page.tsx                              ← step 3
│   ├── loading.tsx                           ← step 3
│   ├── _hooks/use-products-list.ts           ← step 4
│   └── _components/
│       ├── products-view.tsx                 ← step 5
│       ├── products-search.tsx               ← step 5
│       ├── products-table.tsx                ← step 5
│       └── create-product-form.tsx           ← step 6
└── components/layout/nav-items.ts            ← step 7 (edit)
```

> Always work in this order: **text → API → page → hook → components → menu**. That way, everything
> each step needs already exists.

### Step 1. Translations

**Why first?** Your components will call `t("products.title")`. If that key is missing from
`uz.json`, TypeScript shows an error right away.

Make three changes in `src/messages/uz.json`.

**a)** Add the menu label under `"nav"`:

```json
"nav": {
	"dashboard": "Bosh sahifa",
	"users": "Foydalanuvchilar",
	"products": "Mahsulotlar"
},
```

**b)** Add a new error message under `"validation"`:

```json
"validation": {
	"required": "Majburiy maydon",
	"tooLong": "Juda uzun qiymat",
	"positive": "Qiymat 0 dan katta bo'lishi kerak"
},
```

**c)** At the end of the file, after `"users": {...}`, add a comma and a new section:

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

Now add **the same keys** to `ru.json` and `en.json`:

<details>
<summary>Text for <b>ru.json</b></summary>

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
<summary>Text for <b>en.json</b></summary>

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

✅ **Check:** run `pnpm test`. If you forgot a key in one of the files, the test tells you exactly
which key is missing.

> `{price}` and `{page}` are variables. In code you fill them in like this:
> `t("pageOf", { page: 2, total: 5 })` → `2 / 5`.

### Step 2. The API module — `src/api/products.ts`

**Why?** Everything related to the backend lives in this one file: the data type, the URL, the
request function and the hook. Components never call `http` or `fetch` directly. They only use the
hooks from this file.

```ts
import useSWR from "swr";
import useSWRMutation from "swr/mutation";
import type { ApiError } from "@/services/http/api-error";
import { http } from "@/services/http/client";
import type { ListParams, Paginated } from "@/types/api";
import { type RawPaginated, toPaginated } from "@/utils/to-paginated";

// 1. The shape of the data the backend returns
export interface Product {
	id: number;
	name: string;
	price: number;
	in_stock: boolean;
}

// 2. List parameters (page, per_page, search) and the body of the create request
export type ProductsListParams = ListParams;

export type CreateProductBody = {
	name: string;
	price: number;
	in_stock: boolean;
};

// 3. URL and SWR key (the key MUST contain ALL parameters)
export const productsUrl = "/products" as const;
export const productsKey = (params: ProductsListParams) => [productsUrl, params] as const;

// 4. Fetchers — plain functions that send requests to the backend
export const getProducts = async (params: ProductsListParams) =>
	toPaginated(await http.get<RawPaginated<Product>>(productsUrl, { params }));

export const createProduct = (body: CreateProductBody) =>
	http.post<{ data: Product }>(productsUrl, { json: body });

// 5. Hooks — the only thing components use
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

Key points in this file:

- **`http`** sends the request to `/api/backend/products`, and the BFF forwards it to the backend.
  You never write the backend base URL (`BACKEND_URL`).
- **`toPaginated`** converts whatever the backend returns (a Laravel paginator, `{ data, meta }` or a
  plain array) into the same `{ items, page, pageCount, total }` shape.
- **The key is `[url, params]`.** When `params` change (another page, a new search), SWR re-sends
  the request automatically.

### Step 3. The page — `page.tsx` and `loading.tsx`

Create the folder `src/app/[locale]/(app)/products/`.

**`page.tsx`** runs on the server. It has three jobs: set the title, check the permission and render
the client component.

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

// The title in the browser tab
export async function generateMetadata({ params }: ProductsPageProps): Promise<Metadata> {
	const locale = await resolveLocale(params);
	const t = await getTranslations({ locale, namespace: "products" });
	return { title: t("title") };
}

export default async function ProductsPage({ params }: ProductsPageProps) {
	const locale = await resolveLocale(params);
	setRequestLocale(locale);

	// No permission — show a "no access" block instead of the page
	const session = await getSession();
	if (!hasPermission(session, "products.view")) return <ForbiddenState />;

	return (
		<Suspense fallback={null}>
			<ProductsView />
		</Suspense>
	);
}
```

**`loading.tsx`** is the skeleton shown while the page loads:

```tsx
export default function ProductsLoading() {
	return <div className="h-64 animate-pulse rounded-md bg-muted/10" />;
}
```

> ❓ **Why `<Suspense>`?** `ProductsView` reads parameters from the URL (`?page=2`), and Next
> requires such components to be wrapped in `<Suspense>`. Without it, `pnpm build` fails.
>
> ❓ **Is it OK to call `getSession()` twice?** Yes. The layout calls it too, but the result is
> cached, so only one request goes to the backend.

### Step 4. The data hook — `_hooks/use-products-list.ts`

**Why a separate hook?** A component should only care about what is shown. The logic of "read
parameters from the URL and fetch data from the backend" lives in the hook, so the component stays
small and easy to read.

```ts
import type { z } from "zod";
import { type Product, useProducts } from "@/api/products";
import { listParamsSchema } from "@/constants/search-params";
import { useSearchState } from "@/hooks/use-search-state";

export type ProductsSearch = z.infer<typeof listParamsSchema>;

// Don't create a new [] on every render — avoids needless re-renders
const EMPTY_PRODUCTS: Product[] = [];

export const useProductsList = () => {
	// Reads and writes ?page=2&search=... in the URL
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

- **`useSearchState`** stores filters, the page number and search **in the URL**, not in
  `useState`. If a user copies the link and sends it to someone, it opens with the same filters, and
  a page refresh keeps them.
- **`listParamsSchema`** turns invalid URL values (`?page=abc`, `?per_page=99999`) into safe defaults.
- **`isLoading`** means the first load. **`isValidating`** means a later refresh, during which the
  old data stays on screen.

### Step 5. Components

**`_components/products-view.tsx`** is the page's "entry point". Write `"use client"` at the top of
**this file only**. Every component it imports automatically becomes a client component too.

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

**`_components/products-search.tsx`** is the search box. It sends one request after the user stops
typing, not one per key press:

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

	// One request 400 ms after the user stops typing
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

**`_components/products-table.tsx`** is the table. The price is formatted with `useFormatter`
(`12000` → `12,000`):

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
	const format = useFormatter(); // formats numbers and dates for the current language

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

> 💡 `cn(...)` joins class names conditionally: when `isValidating` is `true`, `opacity-60` is added.

### Step 6. The create form — `_components/create-product-form.tsx`

The form demonstrates:

1. **A zod schema** with the field rules. Error messages are written here as `validation.*`
   translation **keys** (`"required"`, `"positive"`).
2. **react-hook-form**, which manages the form.
3. If the backend returns **422** (for example "this name already exists"), `applyServerErrors`
   puts the error under the right field.
4. On success, `invalidate(productsUrl)` refreshes the list.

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

// Error messages are "validation" keys from messages/*.json
const createProductSchema = z.object({
	name: z.string().trim().min(1, "required").max(100, "tooLong"),
	price: z.number({ error: "required" }).positive("positive"),
	in_stock: z.boolean()
});

type CreateProductValues = z.infer<typeof createProductSchema>;

// If the backend returns 422, errors show up under these fields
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
		reset(); // clear the form
		await invalidate(productsUrl); // refresh the list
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

> ❓ **Why no `"use client"` here?** This file is imported by `products-view.tsx`, which is already a
> client component. `"use client"` goes only on the **entry** file that a server component renders.
>
> ❓ **What is `valueAsNumber`?** An input always gives its value as text (`"12000"`).
> `valueAsNumber` turns it into a number (`12000`).

### Step 7. Add it to the menu

Open `src/components/layout/nav-items.ts`.

```ts
// 1) add the Package icon to the import
import { LayoutDashboard, type LucideIcon, Package, Users } from "lucide-react";

// 2) add a new line at the end of NAV_ITEMS
export const NAV_ITEMS: readonly NavItem[] = [
	{ href: "/", labelKey: "dashboard", icon: LayoutDashboard },
	{ href: "/users", labelKey: "users", icon: Users, permission: "users.view" },
	{ href: "/products", labelKey: "products", icon: Package, permission: "products.view" }
];
```

- `href` is written without the locale (`/products`, not `/uz/products`). The language prefix is
  added automatically.
- `labelKey` is the `nav.products` key in `messages/*.json`.
- `permission` — users without this permission don't see the item in the menu.
- Find other icons at https://lucide.dev/icons.

### Step 8. Check your work

```bash
pnpm lint:fix     # fixes formatting and small issues automatically
pnpm typecheck    # TypeScript errors
pnpm test         # tests (including the translation check)
```

In the browser, check the following:

| Check                                 | Expected result                                                                |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| **Products** in the menu as `admin`   | the list, the form and pagination are shown                                    |
| The "Next" button                     | the URL becomes `?page=2` and the list changes                                 |
| Typing `5` in the search box          | only matching products remain                                                  |
| Submitting the empty form             | "Required field" under the fields                                              |
| Adding a product named `Mahsulot 1`   | a backend error: "Bunday nomli mahsulot allaqachon mavjud." ("already exists") |
| Adding a product with a new name      | the form clears and the product appears at the top                             |
| Switching the language to **English** | all text switches to English                                                   |
| Logging in as `viewer`                | the list is there, **the form is not**                                         |

🎉 Done! For every new page, repeat these 8 steps. The fastest way is to copy the `products`
folder and rename things.

---

## 6. Common recipes

### Linking / navigating to another page

```tsx
import { Link, useRouter } from "@/i18n/navigation"; // ⚠️ NOT next/link

<Link href="/products">Products</Link>; // → /uz/products

const router = useRouter();
router.push("/products?page=2");
```

On the server (inside `page.tsx`):

```tsx
import { redirect } from "@/i18n/navigation";

redirect({ href: "/", locale });
```

### Formatting dates and numbers

```tsx
// In a client component
const format = useFormatter();
format.dateTime(new Date(item.created_at), { dateStyle: "medium" }); // Dec 22, 2026
format.number(1500000); // 1,500,000

// In a server component
import { getFormatter } from "next-intl/server";
const format = await getFormatter();
```

> Don't format dates with `new Date().toLocaleDateString()`. The server and the browser produce
> different results, which causes a "hydration" error.

### Show / hide by permission

```tsx
import { Can } from "@/features/auth/components/can";

<Can permission="products.delete">
	<button type="button">Delete</button>
</Can>;
```

Checking in code:

```tsx
import { usePermissions } from "@/features/auth/hooks/use-permissions";

const { can } = usePermissions();
if (can("products.delete")) { ... }
```

Checking on the server (in `page.tsx`):

```tsx
const session = await getSession();
hasPermission(session, "products.view");
```

> ⚠️ `<Can>` only **hides** the button. Real protection must be on the backend (it returns 403).

### Current user info

```tsx
import { useSession } from "@/features/auth/hooks/use-session";

const { data: session } = useSession();
session?.user.fullName;
```

### Delete and update

Add to `src/api/products.ts`:

```ts
export const updateProduct = (id: number, body: CreateProductBody) =>
	http.put<{ data: Product }>(`${productsUrl}/${id}`, { json: body });

export const deleteProduct = (id: number) => http.delete<null>(`${productsUrl}/${id}`);
```

Use it in a component:

```tsx
await deleteProduct(product.id);
await invalidate(productsUrl); // don't forget to refresh the list!
```

### File upload (with progress)

```tsx
import { uploadWithProgress } from "@/services/http/upload";
import { toFormData } from "@/utils/to-form-data";

const [percent, setPercent] = useState(0);

const formData = toFormData({ title: "Report", file }); // file — the File from an <input>
await uploadWithProgress<{ data: { id: number } }>("/documents", formData, {
	onProgress: setPercent
});
```

> **For Laravel:** files can't be sent with `PUT`. Use `POST` and add
> `formData.append("_method", "PUT")` to the form data.

### A page that works without login (e.g. "Forgot password")

1. Create the file `src/app/[locale]/(auth)/forgot-password/page.tsx`.
2. Add the path to `PUBLIC_PATHS` in `src/config/auth.ts`: `"/forgot-password"` (it's already
   there).

### State shared by all pages (Zustand)

`src/store/ui.ts` is the reference. A new store looks like this:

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

> **Don't** put backend data (lists, details) in a store. It belongs in SWR. Zustand is only for UI
> state: whether the sidebar is open, the selected tab and so on.

### Your own UI component (Button)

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

Usage: `<Button variant="outline" onClick={...}>Cancel</Button>`. For a submit button:
`<Button type="submit">`.

### Colors

Don't hard-code HEX colors (`bg-[#1a6e56]`). Use the named colors. They switch automatically
between light and dark themes:

| Class                                    | Purpose                  |
| ---------------------------------------- | ------------------------ |
| `bg-background` / `text-foreground`      | main background and text |
| `bg-primary` / `text-primary-foreground` | primary button           |
| `text-muted`                             | secondary text           |
| `border-border`                          | borders                  |
| `text-danger`                            | errors                   |

To add a new color, define it in `src/app/globals.css` (inside both `:root` and `.dark`) and in
`tailwind.config.ts`.

### Heavy libraries (charts, Excel, PDF)

Don't add these with a normal `import`, or every page gets slower. Load them only when needed:

```tsx
// A component — in a client file
import dynamic from "next/dynamic";

const SalesChart = dynamic(() => import("./sales-chart").then((m) => m.SalesChart), {
	ssr: false,
	loading: () => <p>...</p>
});

// A function — when a button is clicked
const handleExport = async () => {
	const { exportToExcel } = await import("@/features/export/excel");
	await exportToExcel(rows);
};
```

### Adapting to your backend (once, at the start of a project)

| What                                            | Where                                       |
| ----------------------------------------------- | ------------------------------------------- |
| Login / logout / me paths                       | `src/config/auth.ts` → `BACKEND_AUTH_PATHS` |
| Cookie name and lifetime                        | `src/config/auth.ts`                        |
| Shape of the `/me` response (user, permissions) | `src/features/auth/session.ts` → `meSchema` |
| Shape of list responses (pagination)            | `src/utils/to-paginated.ts`                 |
| Page sizes, search delay                        | `src/config/app.ts`                         |

---

## 7. Before you commit

Run these three every time:

```bash
pnpm lint:fix && pnpm typecheck && pnpm test
```

Git hooks also run automatically:

- On **commit**, Biome formats your code.
- On **push**, typecheck and the tests run. If anything fails, the push is **stopped**.

Checklist:

- [ ] All on-screen text goes through `t(...)` and exists in **all three** languages.
- [ ] Internal links come from `@/i18n/navigation`.
- [ ] `invalidate(url)` is called after every mutation (create, update, delete).
- [ ] No `any`, `@ts-ignore` or `console.log` left behind.
- [ ] No component is longer than 200 lines (split it if it is).
- [ ] If you added a library, you checked the bundle size with `pnpm analyze`.

Git workflow:

```bash
git checkout -b feature/products      # don't work directly on main
git add .
git commit -m "feat: add products page"
git push -u origin feature/products   # then open a Pull Request
```

---

## 8. Common errors and fixes

| Error / symptom                                                       | Cause                                                                        | Fix                                                                |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Login succeeds, then you're sent back to login                        | `COOKIE_SECURE=true` on local http                                           | Set `COOKIE_SECURE=false` in `.env.local` and restart the server   |
| A "Retry" page right after login                                      | The backend is down or `BACKEND_URL` is wrong                                | Is `pnpm mock:backend` running? Check `.env.local`                 |
| `useSearchParams() should be wrapped in a suspense boundary`          | The component is not inside `<Suspense>`                                     | Wrap it in `<Suspense>` in `page.tsx` (step 3)                     |
| `Hydration failed...`                                                 | `window`, `localStorage`, `Date.now()` or `Math.random()` used during render | Move them into `useEffect` or an event handler                     |
| Red underline under `t("...")`                                        | The key is missing from `uz.json`                                            | Add the key                                                        |
| `pnpm test` — `ru.json kalitlari uz.json bilan bir xil` (keys differ) | The key was added to only one language                                       | Add it to all three files                                          |
| `You're importing a component that needs "server-only"`               | A client component imports a server file                                     | Load the server data in `page.tsx` and pass it down as props       |
| `Type 'Promise<{ locale: string }>' is not assignable...`             | Wrong `params` type                                                          | Use `params: LocaleParams` and `resolveLocale(params)`             |
| `POST /api/backend/...` → 403 Forbidden                               | The request came from another domain or a manual `fetch`                     | Use `http` through `src/api/*`                                     |
| The list doesn't update after adding                                  | `invalidate` was not called                                                  | `await invalidate(productsUrl)`                                    |
| A button shows the same text in every language                        | The text is hard-coded                                                       | Move it to `t("...")`                                              |
| Commit rejected (lefthook)                                            | Lint error                                                                   | Run `pnpm lint:fix`, then commit again                             |
| `pnpm: command not found`                                             | pnpm isn't installed                                                         | Section 1: `corepack enable`                                       |
| `BUILD_STANDALONE=true pnpm build` → `EPERM` on Windows               | pnpm symlinks                                                                | Standalone builds only on Linux/CI. Use plain `pnpm build` locally |

---

## 9. Don't! — the list of rules

| ❌ Don't                                              | ✅ Do instead                                         |
| ----------------------------------------------------- | ----------------------------------------------------- |
| `import Link from "next/link"`                        | `import { Link } from "@/i18n/navigation"`            |
| Put the token in `localStorage`, state or the console | You never handle the token — the BFF adds it          |
| `fetch("https://api...")` in a component              | A hook from `src/api/<resource>.ts`                   |
| Hard-code text: `<h1>Products</h1>`                   | `<h1>{t("title")}</h1>`                               |
| Keep filters and the page number in `useState`        | `useSearchState` (in the URL)                         |
| Put backend data in Zustand                           | SWR (`src/api/*`)                                     |
| Write `"use client"` in `page.tsx`                    | Move the interactive part to `_components/*-view.tsx` |
| `any`, `@ts-ignore`, `!` (non-null)                   | Write the correct type                                |
| `arr.toSorted()`, `Object.groupBy()`                  | `[...arr].sort()`, `reduce` (older browsers)          |
| Name a secret with the `NEXT_PUBLIC_` prefix          | `NEXT_PUBLIC_` is only for public values              |
| Call `redirect()` inside `try/catch`                  | Call it outside the `try/catch`                       |
| `npm install` / `yarn add`                            | `pnpm add <package>`                                  |

If you have a question, look at the ready-made example in `src/app/[locale]/(app)/users/` first. It
follows every rule in this guide.
