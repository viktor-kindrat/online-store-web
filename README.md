# M&H — вебклієнт інтернет-магазину

Фронтенд інтернет-магазину одягу, взуття та аксесуарів **M&H** (курсовий проєкт, варіант 13).
Застосунок показує каталог із пошуком, сортуванням і нескінченним прокручуванням, сторінки товарів,
кошик, оформлення замовлення з промокодами та онлайн-оплатою (WayForPay), історію замовлень покупця
та адмін-панель (товари, категорії, склад, замовлення, покупці, промокоди, доставка, звіти).

Бекенд — окремий репозиторій `online-store-api` (NestJS, модульний моноліт). Вебклієнт спілкується з ним
лише через REST API `/api/v1`.

Продакшн: <https://mh.khvis.dev>

## Стек

- **Next.js 16** (App Router, `cacheComponents` / Partial Prerendering, `output: "standalone"`)
- **React 19**, **TypeScript** у строгому режимі (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` тощо)
- **Tailwind CSS 4** і власні компоненти дизайн-системи в `src/components/ui`
- **React Hook Form** + **Zod** для форм і валідації (повідомлення українською)
- **Tiptap** — редактор опису товару, **isomorphic-dompurify** — санітизація HTML опису
- **openapi-typescript** — типи API, згенеровані з `openapi.json` бекенду
- **pnpm 10**, **Node.js 22**

## Структура

```
src/
├── app/                      маршрути App Router
│   ├── (store)/              вітрина: /, /category/[slug], /products/[id], /cart, /checkout
│   ├── (auth)/               /login, /register, /verify-email
│   ├── (account)/            кабінет покупця: /orders
│   ├── admin/                адмін-панель /admin/*
│   ├── layout.tsx            кореневий layout, метадані сайту, провайдери
│   └── not-found.tsx         сторінка 404
├── features/                 функціональні модулі (UI + логіка конкретної фічі)
│   ├── catalog/              серверне завантаження каталогу, картки, сторінка товару, метадані
│   ├── cart/                 кошик у localStorage
│   ├── checkout/             оформлення, доставка, промокоди, серверний розрахунок суми
│   ├── payments/             ініціація оплати та перехід на платіжну сторінку
│   ├── orders/               історія та скасування замовлень
│   ├── delivery/             способи доставки з API (назви й вартість)
│   ├── auth/                 сесія, вхід/реєстрація, підтвердження пошти
│   └── admin/                адмін-розділи та їхні форми
├── components/               спільні компоненти: ui/ (кнопки, поля, таблиці, модалки, тости), layout/
└── lib/
    ├── api/                  HTTP-клієнт браузера (client.ts), серверний клієнт (server.ts),
    │                         Idempotency-Key (idempotency.ts), типи API (types.ts, generated/)
    ├── validation/           спільні Zod-правила
    ├── config/               константи сайту (назва, URL, Open Graph)
    └── utils/                форматування грошей, міток, HTML, медіа
```

Групи маршрутів у дужках — `(store)`, `(auth)`, `(account)` — лише групують файли й не змінюють URL.

Каталог і сторінки товарів рендеряться на сервері (Server Components у `Suspense`): назви, ціни
й описи потрапляють у HTML, а клієнтськими лишаються тільки інтерактивні частини — фільтри,
нескінченне прокручування, галерея та кнопка «Додати в кошик». Дані завантажуються на кожен
запит (`connection()`), тож під час збирання застосунок до API не звертається.

## Змінні середовища

| Змінна | Коли читається | Призначення |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | під час збирання | Публічна адреса API для браузера, напр. `https://mh.khvis.dev/api/v1`. Вбудовується в клієнтський бандл і в Content-Security-Policy (`connect-src`, `img-src`), тому після зміни потрібне нове збирання. За замовчуванням `http://localhost:3000/api/v1`. |
| `API_INTERNAL_URL` | під час роботи сервера | Адреса API для серверного рендерингу, напр. `http://api:3000/api/v1` у внутрішній мережі Docker. Якщо не задана, використовується `NEXT_PUBLIC_API_URL`. |
| `MEDIA_ORIGIN` | під час збирання | Origin сховища зображень для `img-src` у CSP. За замовчуванням — S3-бакет магазину. |
| `PORT`, `HOSTNAME` | під час роботи сервера | Порт і інтерфейс standalone-сервера (в образі `3000` і `0.0.0.0`). |

Для локальної розробки скопіюйте `.env.example` у `.env.local` і за потреби змініть адресу API.

## Локальний запуск

Потрібні Node.js 22 і pnpm 10 (`corepack enable`), а також запущений бекенд `online-store-api`
(за замовчуванням `http://localhost:3000/api/v1`, перевірка — `GET /api/v1/health`).

```bash
pnpm install
cp .env.example .env.local
pnpm dev -p 3001
```

Застосунок буде доступний на <http://localhost:3001>. Адреса вебклієнта має бути в `CORS_ORIGIN`
бекенду, бо браузер надсилає запити до API з cookie сесії.

Корисні команди:

```bash
pnpm typecheck   # генерує типи маршрутів (next typegen) і запускає tsc --noEmit
pnpm lint        # ESLint
pnpm build       # продакшн-збирання (.next/standalone)
pnpm openapi:gen # перегенерувати типи API з openapi.json
```

## Збирання

```bash
NEXT_PUBLIC_API_URL=https://mh.khvis.dev/api/v1 pnpm build
```

Збирання не потребує доступного API. Результат — `.next/standalone/server.js`; для ручного запуску
поруч треба покласти `.next/static` і `public` (так робить `Dockerfile`).

Docker-образ:

```bash
docker build --build-arg NEXT_PUBLIC_API_URL=https://mh.khvis.dev/api/v1 -t online-store-web .
docker run -p 3001:3000 -e API_INTERNAL_URL=http://host.docker.internal:3000/api/v1 online-store-web
```

Образ багатоетапний (`node:22-alpine`), сервер у ньому працює від непривілейованого користувача `nextjs` (uid 1001).

## Деплой

Workflow `.github/workflows/deploy.yml` запускається на push у `main` (або вручну):

1. **verify** — `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint` і продакшн-збирання з
   продакшн-адресою API;
2. **build-and-push** — збирає Docker-образ і публікує його в GitHub Container Registry як
   `ghcr.io/<owner>/online-store-web:latest` та `:<sha коміту>`;
3. **deploy** — через AWS Systems Manager запускає на EC2-інстансі документ `mh-deploy` для сервісу
   `web`: сервер лише завантажує готовий образ із GHCR і перезапускає контейнер.

Усі сторонні GitHub Actions закріплені за повним SHA коміту, версія вказана в назві кроку.
До AWS workflow входить через OIDC без статичних ключів. Він бере роль `mh-github-deploy`, якій довіряють
лише запуски з гілки `main` цього репозиторію та `online-store-api`. Роль може тільки запустити `mh-deploy`
на одному інстансі й прочитати результат.

## Типи API

Типи генеруються з OpenAPI-специфікації бекенду:

1. Отримайте свіжий `openapi.json` із `online-store-api` і покладіть його в корінь цього репозиторію.
2. Виконайте:

   ```bash
   pnpm openapi:gen
   ```

   Команда перезаписує `src/lib/api/generated/schema.ts`. Не редагуйте цей файл вручну.
3. Запустіть `pnpm typecheck`, щоб побачити місця, де змінився контракт.

`src/lib/api/types.ts` лише дає зручні імена схемам із `generated/schema.ts`. Власні уточнення там
є тільки для адреси доставки замовлення й полів платіжної форми, які генератор описує надто загально.

## Адмін-панель

| Розділ | Що вміє |
| --- | --- |
| `/admin/products` | пошук за назвою, сторінки по 20, доступний залишок для видимих рядків, архівування |
| `/admin/inventory` | ті самі сторінки й пошук; залишок не можна зробити меншим за зарезервований |
| `/admin/orders` | сторінки, фільтр за статусом і `?customerId=`, зміна статусу, деталі замовлення |
| `/admin/customers` | пошук за поштою, профіль покупця з його замовленнями |
| `/admin/delivery` | назва й вартість кожного способу доставки (вводиться в гривнях) |
| `/admin/reports` | дохід, продажі за категоріями й топ товарів за один період, за датою оплати |

Сторінка, фільтри й пошук зберігаються в URL, тож посиланням можна поділитися, а «Назад» повертає
попередній стан списку.

## Безпека

- Заголовки безпеки (CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`,
  `Permissions-Policy`) задаються в `next.config.ts`; форма оплати може відправлятися лише на
  `https://secure.wayforpay.com`.
- HTML опису товару проходить через DOMPurify з білим списком тегів, які створює редактор.
- Створення замовлення й оплати надсилається з заголовком `Idempotency-Key`, тож повторна спроба
  не створює дублікат.
