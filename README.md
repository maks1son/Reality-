# VEXUM

> AI-powered финансовая диагностика для малого бизнеса. Загрузите цифры — получите вердикт, патологии, сценарии и предписания.

Production-ready full-stack SaaS на Next.js 14 + Prisma + Anthropic Claude.

---

## Стек

| Слой | Технология |
| --- | --- |
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Backend | Next.js API routes (Node.js runtime) |
| Database | PostgreSQL + Prisma 5 |
| Auth | NextAuth.js — Email magic-link + Yandex OAuth |
| AI | Anthropic SDK, model `claude-sonnet-4-20250514` |
| Payments | ЮKassa (стаб + clean integration point) |
| Storage | Local (dev), S3-compatible (Selectel/Yandex Object Storage) |

## Быстрый старт (локально)

```bash
# 1. Установка зависимостей
npm install

# 2. Поднимите Postgres (через docker-compose) или используйте свой
docker compose up -d db

# 3. Скопируйте .env.example -> .env и заполните минимум:
#    DATABASE_URL, NEXTAUTH_SECRET, ANTHROPIC_API_KEY
cp .env.example .env

# 4. Прогоните миграции и сид
npx prisma migrate dev --name init
npm run prisma:seed

# 5. Запуск
npm run dev
```

Откройте `http://localhost:3000`.

### Сгенерировать `NEXTAUTH_SECRET`

```bash
openssl rand -base64 32
```

## Переменные окружения

См. `.env.example` — описаны все используемые переменные. Минимум для разработки:

```env
DATABASE_URL=postgresql://vexum:vexum@localhost:5432/vexum
NEXTAUTH_SECRET=...               # обязательно
NEXTAUTH_URL=http://localhost:3000
ANTHROPIC_API_KEY=sk-ant-...      # без неё AI-анализ работать не будет
```

Email-вход и Яндекс-OAuth включаются автоматически, как только вы заполните соответствующие переменные.

## Архитектура

```
app/
├── (marketing)/         публичный сайт: /, /pricing, /about
├── (app)/               приватный кабинет: /dashboard, /diagnostic/*, /history, /settings
├── login/               форма входа + verify
├── api/
│   ├── auth/[...nextauth]   NextAuth handler
│   ├── diagnostic/create    POST: создать, асинхронно вызвать Claude
│   ├── diagnostic/[id]      GET: получить отчёт / статус
│   ├── upload               POST: разбор CSV (мультибанк)
│   ├── billing/subscribe    POST: dev-стаб платежей
│   ├── webhooks/yookassa    POST: webhook (готов к интеграции)
│   └── health               GET: liveness probe
components/
├── ui/                  примитивы (Button, Input, Card, Badge)
├── marketing/           навигация, тарифы
├── diagnostic/          форма + рендер отчёта
└── app/                 авторизованная навигация
lib/
├── ai/                  client.ts, prompts.ts, analyzer.ts, metrics.ts
├── parsers/             tinkoff.ts, sber.ts, alfa.ts + общая инфраструктура
├── auth.ts              NextAuth options
├── db.ts                Prisma singleton
└── utils.ts             форматтеры
prisma/
├── schema.prisma
└── seed.ts              demo@vexum.local + 3 примера диагностик
```

### AI: детерминированные метрики + интерпретация

Чтобы модель не галлюцинировала числа:

1. **Метрики считаются в коде** (`lib/ai/metrics.ts`):
   - Рентабельность = `(revenue - expenses) / revenue × 100`
   - Запас прочности (мес) — эвристика на основе чистой маржи
   - Долговая нагрузка — `debt / annualRevenue × 100`
   - Индекс риска (0–100) — композит
2. **Уже посчитанные значения передаются в системный промпт.** Модель видит цифры и **только** интерпретирует их.
3. **На выходе** AI возвращает строгий JSON, проверяемый Zod-схемой (`lib/ai/types.ts`). Метрики из ответа модели **перезаписываются** детерминированными значениями перед сохранением в БД — модель не имеет шанса испортить числа.

Промпт см. в `lib/ai/prompts.ts`.

### Парсеры выписок

`lib/parsers/{tinkoff,sber,alfa}.ts` — общая структура: `(buffer) -> { transactions, monthlyAggregates, detectedFormat }`.

Категоризация — простой правиловой классификатор по ключевым словам (налоги / ФОТ / аренда / маркетинг / поставщики / прочее). Замена на AI-категоризацию — точечная, без переписывания.

Тинькофф-формат разобран реалистично (с robust mapping по заголовкам). Сбер и Альфа реализованы по той же схеме как best-effort стабы — реальные экспорты вариативны, расширяйте при необходимости.

### Тарифные ограничения

- `FREE`: 1 диагностика в календарный месяц.
- `MONTHLY` / `YEARLY` / `PREMIUM`: без лимитов.

Логика в `app/api/diagnostic/create/route.ts`. Платежи через `app/api/billing/subscribe/route.ts` (dev-стаб) и `app/api/webhooks/yookassa/route.ts` (production webhook).

### Подключение ЮKassa (production)

В `app/api/billing/subscribe/route.ts` замените стаб на:

```ts
import YooKassa from 'yookassa';
const kassa = new YooKassa({
  shopId: process.env.YOOKASSA_SHOP_ID!,
  secretKey: process.env.YOOKASSA_SECRET_KEY!,
});

const payment = await kassa.createPayment({
  amount: { value: '4990.00', currency: 'RUB' },
  confirmation: { type: 'redirect', return_url: `${origin}/settings` },
  description: `VEXUM ${plan}`,
  metadata: { userId: session.user.id, plan },
}, idempotenceKey);
```

`app/api/webhooks/yookassa/route.ts` уже принимает `payment.succeeded` / `payment.canceled` и обновляет `Subscription` + `User.plan`. Не забудьте включить проверку подписи (TODO-маркер в коде).

## Деплой

### Docker (рекомендовано)

```bash
docker compose up -d
docker compose exec app npx prisma migrate deploy
docker compose exec app npm run prisma:seed   # опционально
```

Приложение на `:3000`, Postgres на `:5432`. Для production пробросьте порты через nginx/Caddy и поставьте сертификат.

### Yandex Cloud / Selectel

**Compute (RU-hosting, 152-ФЗ):**
1. **Yandex Cloud Compute** или **Selectel Cloud Servers** — VPS 2 vCPU / 4 GB RAM достаточно для старта.
2. Установите Docker + docker-compose.
3. Склонируйте репо, заполните `.env`, выполните `docker compose up -d`.
4. Поставьте Caddy или nginx перед контейнером (Caddy сам выпустит Let's Encrypt сертификат).

**Managed Postgres** — рекомендую вынести БД из docker-compose в управляемый сервис (Yandex Managed PostgreSQL / Selectel DBaaS) и указать `DATABASE_URL` напрямую.

**Object Storage (S3-совместимый):**
- **Selectel Object Storage** — `S3_ENDPOINT=https://s3.storage.selcloud.ru`
- **Yandex Object Storage** — `S3_ENDPOINT=https://storage.yandexcloud.net`

Заполните `S3_*` в `.env` — каркас для хранения CSV/PDF на месте, активируйте по мере необходимости.

**Email-провайдер для magic-link:**
- Yandex 360 для бизнеса (SMTP),
- Resend (international),
- UniSender Go.

**Healthcheck:** `GET /api/health` возвращает `200 {status:'ok'}` — используйте для load balancer / k8s probe.

## Скрипты

```bash
npm run dev             # dev-сервер на :3000
npm run build           # production build (включая prisma generate)
npm run start           # запуск production-сборки
npm run lint            # ESLint
npm run typecheck       # tsc --noEmit
npm run prisma:migrate  # prisma migrate dev
npm run prisma:deploy   # prisma migrate deploy (production)
npm run prisma:seed     # сид с 3 демо-диагностиками
```

## Демо-данные

После `npm run prisma:seed`:

- Пользователь: `demo@vexum.local`
- 3 примера отчётов: «Северный Хлеб» (critical), «Студия дизайна» (stable), «ТехноСервис» (mixed).

Чтобы войти как demo-пользователь без SMTP — настройте локальный SMTP (mailhog, например) и используйте magic-link, либо создайте сессию вручную в БД.

## Дизайн

Steel-blue minimalism: navy (`#1F2D3D`), steel blue (`#5B8DB8`), субтильные blue-tints (`#DDE7F0`, `#C5D6E5`).

- DM Serif Display — wordmark + verdict
- JetBrains Mono — все числа, метки, ID
- Inter — body
- Zero `border-radius`, никаких теней и градиентов, всё на 1px-границах

Палитра в `tailwind.config.ts` и CSS-переменных в `app/globals.css`.

## Что НЕ в скоупе сейчас

- Мобильное приложение (web responsive)
- Telegram-бот (placeholder в settings)
- Мультиязычность (только русский)
- White-label B2B-кабинет (placeholder API key)

## Лицензия

Proprietary. (c) VEXUM.
