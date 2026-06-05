# Frontend Architecture

## Обзор

Фронтенд разделён на три независимых слоя: `library`, `adapter`, `application`. Каждый слой имеет строго определённую зону ответственности, зависимости направлены в одну сторону: `application` → `adapter` → `library`.

```
src/
├── library/       # переиспользуемая инфраструктура, не знает о домене
├── adapter/       # связь с бэкендом, изолирует детали API
└── application/   # UI, роутинг, бизнес-логика представления
```

---

## Слой `library`

Набор инфраструктурных утилит без какой-либо зависимости от домена приложения.

### `library/api`

HTTP-инфраструктура поверх axios. Основные классы:

**`Client`** — создаёт axios instance с базовым URL и подключает interceptors для логирования и обработки ошибок. Принимает `Config`:

```ts
type Config = { base: string; token?: string; dev?: boolean; mock?: boolean }
```

**`Requests`** — статический менеджер HTTP-запросов. Ключевые возможности:
- **Дедупликация**: одинаковый запрос, отправленный дважды параллельно, уйдёт на сервер один раз.
- **Авторетраи**: при 500-й ошибке повторяет запрос 3 раза с задержкой 5 сек.
- **Schema-driven API**: `Requests.createFrom(schema)` принимает схему эндпоинтов и возвращает типизированный объект методов.

**`Mocks`** — подключает файлы с axios-mock-adapter моками по glob-паттерну, используется в режиме `mock`.

**`Logger`** — логирует request/response/error в консоль в dev/mock режимах.

### `library/models/mitt.ts`

Типизированная реализация event bus. Каждое событие имеет строго типизированный handler с конкретной сигнатурой:

```ts
class Mitt<E extends Record<string, (...args: never[]) => unknown>> {
  on<K>(event: K, handler: E[K]): void
  emit<K>(event: K, ...args: Parameters<E[K]>): Promise<ReturnType<E[K]>>
}
```

Один event — один handler (последующий `on` перезаписывает предыдущий). `emit` всегда асинхронный и возвращает результат handler'а.

---

## Слой `adapter`

Изолирует приложение от конкретного бэкенда. Приложение никогда не вызывает HTTP напрямую — только через адаптер.

### Интерфейс адаптера

`adapter/adapter.ts` определяет абстрактный класс `IAdapter`:

```ts
abstract class IAdapter {
  abstract get auth(): ITokens | null
  abstract get user(): IUser | null
  abstract get game(): GameService

  abstract setup(config: Config): Promise<void>
  abstract init(): Promise<void>
  abstract destroy(): Promise<void>
  abstract emit: typeof mitt.emit
}
```

Конкретная реализация — `Seatrade`. Обёртка `Adapter` делегирует всё в `this.instance`, что позволяет в будущем подменить реализацию через `adapter.set(otherAdapter)`.

### Жизненный цикл адаптера

Адаптер проходит два этапа инициализации:

1. **`setup(config)`** — создаёт HTTP-клиент (`Client`), регистрирует axios instance в `Requests`, подключает моки если `config.mock === true`. Вызывается один раз.

2. **`init()`** — запускает сервисы (auth, user), регистрирует handlers в mitt. После `init()` шина событий становится рабочей.

`destroy()` — сбрасывает состояние сервисов.

### Шина событий

`adapter/events.ts` объявляет все события приложения как типизированный словарь:

```ts
type Events = {
  'auth.login':    (input: AuthCredentialsInput) => Promise<ITokens>
  'auth.register': (input: AuthCredentialsInput) => Promise<ITokens>
  'user.read':     () => Promise<IUser>
  'game.start':    () => Promise<void>
  'game.undock':   () => Promise<void>
  'game.trade.buy': (goodId: string) => Promise<void>
  // ...
}
```

Handlers регистрируются в `Seatrade.subscribe()` при вызове `adapter.init()`:

```ts
private subscribe = () => {
  mitt.on('auth.login',    this.services.auth.login)
  mitt.on('game.start',    async () => { await this.services.game.start() })
  mitt.on('game.trade.buy', async (goodId) => { this.services.game.tradeBuy(goodId) })
  // ...
}
```

Приложение вызывает события через `mitt.emit(...)` — оно не знает, какой сервис обрабатывает вызов.

### HTTP-запросы в адаптере

Каждый сервис работает со своей схемой эндпоинтов. Схема — это статический объект, описывающий URL, метод и типы запроса/ответа:

```ts
// adapter/seatrade/auth/schema.ts
export const schema = {
  login: {
    url: 'auth/login',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, { username: string; password: string }>,
    response: undefined as unknown as ITokens,
  },
}
```

Из схемы через `requests(schema)` создаётся типизированный API-объект:

```ts
// adapter/seatrade/auth/service.ts
const api = requests(schema)  // { login: (data) => Promise<ITokens> }

class AuthService {
  login = async (input) => {
    return this.setData(await api.login(toLoginRequest(input)))
  }
}
```

### Токен авторизации

Один токен на сессию. `tokenStorage` (`adapter/seatrade/token-storage.ts`) управляет тремя ключами в localStorage: `token`, `role`, `username`. Живёт в слое `adapter` — может импортироваться и адаптером, и application.

В `setup.ts` interceptor читает токен динамически при каждом запросе:

```ts
instance.interceptors.request.use((request) => {
  const token = tokenStorage.get()
  if (token) request.headers['Authorization'] = `Bearer ${token}`
  return request
})
```

После логина роль (`user` | `admin`) сохраняется в `tokenStorage.set(token, role, username?)`. Guards в роутере проверяют `tokenStorage.getRole()`.

### Состояние адаптера

Сервисы хранят своё состояние через MobX `makeAutoObservable`. `Seatrade` пробрасывает computed-геттеры наружу:

```ts
@computed get auth(): ITokens | null { return this.services.auth.data }
@computed get user(): IUser | null    { return this.services.user.data }
get game(): GameService               { return this.services.game }
```

UI читает `adapter.user`, `adapter.game.player` и т.д. как реактивные MobX-значения.

---

## Слой `application`

UI и логика представления. Состоит из `core` (инфраструктура приложения) и `modules` (функциональные блоки).

### `application/core`

**`root/rootStore.ts`** — `RootStore`, MobX-синглтон, управляющий жизненным циклом приложения и адаптера:

```ts
*mount() {
  yield adapter.setup(adapterConfig)  // настроить HTTP
  yield adapter.init()                // запустить сервисы, зарегистрировать handlers
}
```

Использует MobX `flow` для генераторных async-методов. Счётчик `generation` защищает от race condition при React StrictMode double-invoke.

**`root/stores.ts`** — `stores`, корень mobx-keystone дерева доменных сторов модулей (`stores.admin` — `GoodsAdminStore`). Единая точка для снапшотов/патчей и для отладочного логирования (`root/debug.ts`, флаг `VITE_DEBUG_STORE`). Не путать с `rootStore.ts`: `rootStore` — bootstrap/auth/`ready` приложения, `stores` — дерево сторов фич.

**`routes.tsx`** — React Router с guard'ами `RequireAuth` и `RequireAdmin`, проверяющими `tokenStorage.getRole()`.

### `application/modules`

Функциональные модули. Каждый модуль с CRUD-данными строится по единому паттерну:

```
events.ts         ← типизированный контракт события
    ↓
adapter/service   ← обрабатывает событие, вызывает API
    ↓
application/store ← MobX (makeAutoObservable), вызывает mitt.emit, хранит данные
    ↓
application/view  ← чистая функция: доменные типы → UI-типы
    ↓
application/ui    ← observer-компонент, читает store.view
```

**`modules/auth`** — форма логина/регистрации. Мутации через React Query вызывают `mitt.emit('auth.login', ...)` и сохраняют результат через `tokenStorage.set(token, role, username?)`.

**`modules/game`** — игровой модуль. UI-компоненты читают состояние напрямую из `adapter.game` (MobX observable). Действия уходят через `mitt.emit`. Игровой цикл вызывает `adapter.game.tick(dt, keys)` напрямую — горячий путь (60fps), шина событий здесь избыточна.

**`modules/admin`** — панель управления. Полный пример паттерна выше: `GoodsAdminStore` (store.ts) + `view()` (view.ts) + `GoodsTab` (observer-компонент). Компонент не знает о доменных типах (`IGoodItem`, `min_price`) — работает только с UI-типами (`UIGoodRow`, `priceRange`).

---

## Поток данных: от UI до бэкенда

### Игровое действие (прямое)

```
UI component
  │ mitt.emit('game.trade.buy', 'silk')
  ▼
Mitt → Seatrade.subscribe → GameService.tradeBuy('silk')
  │ обновляет MobX state оптимистично
  │ накапливает delta в BalanceSync
  ▼
(при undock) GameService.undock() → BalanceSync.flushDock()
  │ requests(gameSchema).sync({ delta })
  ▼
POST /api/game/sync → { gold, game_over }
  │ runInAction(() => applyServerBalance(result))
  ▼
MobX обновляет player.gold → UI перерисовывается
```

### CRUD-модуль (через store + view)

```
observer-компонент читает store.view
  │ onDelete(id)  → store.delete(id)
  ▼
GoodsAdminStore.delete(id)
  │ await mitt.emit('admin.goods.delete', id)
  ▼
Mitt → AdminService.delete(id)
  │ goodsApi.deleteGood({ id })
  ▼
DELETE /api/admin/goods/{id}
  │ runInAction → store.goods фильтруется
  ▼
store.view пересчитывается → компонент перерисовывается
```

---

## Режим моков

В режиме mock (`yarn front` = `vite --mode mock`, `import.meta.env.MODE === 'mock'`) адаптер подключает axios-mock-adapter поверх того же axios instance. Моки описаны в `adapter/seatrade/mocks.ts` и перехватывают запросы до того, как они уходят на сеть. Реальный бэкенд при этом не нужен.

`onNoMatch: 'passthrough'` в mock-адаптере пропускает запросы без мока на реальный сервер — это позволяет смешивать реальные и замоканные эндпоинты при разработке.

---

## Переменные окружения

Две **независимые** системы, не путать:

| Система | Файлы | Кто потребляет | Когда |
|---|---|---|---|
| Инфраструктура | `env/backend.env`, `env/postgres.env` | контейнеры backend и postgres | runtime контейнера |
| Фронт | `frontend/.env*` + build-args в `docker-compose.yml` | бандл фронта | **этап сборки** (`vite build`) |

Фронт читает переменные только с префиксом `VITE_` через `import.meta.env`, валидирует zod-ом в `core/config/env.ts`. Значения **вшиваются в бандл при сборке** — у статики в nginx рантайм-env нет, поэтому смена переменной в docker требует пересборки образа.

Переменные **обязательны** — у `env.ts` нет дефолтов-фолбэков. Если значение отсутствует или не проходит валидацию, приложение падает при старте с понятной ошибкой (а не молча подставляет «удобное» значение, маскируя ошибку конфигурации). Источники значений:
- `frontend/.env` — локальные значения для `yarn front`. В `.gitignore`, в репо не лежит; новый разработчик копирует из `.env.example`. Исключён из docker-контекста через `.dockerignore`, чтобы не перебить build-args.
- `frontend/.env.example` — шаблон-документация (что нужно скопировать в `.env`).
- build-args в `docker-compose.yml` → `ENV` в `Dockerfile` — то, что попадает в docker-сборку.

Режим определяется флагом `--mode` Vite → `import.meta.env.MODE` (→ `env.__NODE_ENV__`): `mock` для `yarn front`, `production` для docker-сборки.

**Переменные фронта:**

| Переменная | Назначение |
|---|---|
| `VITE_API_URL` | базовый URL API |
| `VITE_APP_NAME` | имя приложения |
| `VITE_DEBUG_STORE` | `true` — логировать экшены и мутации сторов в консоль (см. `core/root/debug.ts`). Опциональна (по умолчанию `false`). Локально включается в `frontend/.env`, в docker — `VITE_DEBUG_STORE=true docker compose build frontend` |
