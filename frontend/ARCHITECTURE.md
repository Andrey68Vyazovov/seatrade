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

Токен хранится в `localStorage`. В `setup.ts` после создания `Client` навешивается interceptor, который динамически читает токен из localStorage на каждый запрос:

```ts
instance.interceptors.request.use((request) => {
  const token = getAccessToken()
  if (token) request.headers['Authorization'] = `Bearer ${token}`
  return request
})
```

Это значит токен не нужно передавать при инициализации — он подхватывается автоматически после логина.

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

**`root/store.ts`** — MobX Store, управляющий жизненным циклом адаптера:

```ts
*mount() {
  yield adapter.setup(adapterConfig)  // настроить HTTP
  yield adapter.init()                // запустить сервисы, зарегистрировать handlers
}
```

Использует MobX `flow` для генераторных async-методов. Счётчик `generation` защищает от race condition при React StrictMode double-invoke.

**`config/tokens.ts`** — утилиты для работы с localStorage: `getAccessToken()`, `setTokens()`, `clearTokens()`, `getUsername()`.

**`config/instance.ts`** — отдельный axios instance с auth interceptor, используется для прямых вызовов вне системы `Requests` (если понадобится в будущем).

**`routes.tsx`** — React Router с guard'ом `RequireAuth`, проверяющим наличие токена в localStorage.

### `application/modules`

Функциональные модули — каждый содержит UI-компоненты, хуки и API-вызовы через mitt.

**`modules/auth`** — форма логина/регистрации. Мутации вызывают `mitt.emit('auth.login', ...)` и сохраняют токен в localStorage через `setTokens`:

```ts
export const useLoginMutation = () => useMutation({
  mutationFn: (input) => mitt.emit('auth.login', input),
  onSuccess: (tokens, input) => setTokens(tokens, input.username),
})
```

**`modules/game`** — игровой модуль. UI-компоненты читают состояние напрямую из `adapter.game` (MobX observable). Действия уходят через `mitt.emit`:

```ts
// где-то в UI
mitt.emit('game.trade.buy', goodId)
mitt.emit('game.undock')
```

Игровой цикл (`use-game-loop.ts`) вызывает `adapter.game.tick(dt, keys)` напрямую — это горячий путь (60fps), шина событий здесь избыточна.

---

## Поток данных: от UI до бэкенда

```
UI component
  │ mitt.emit('game.trade.buy', 'silk')
  ▼
Mitt (events.ts)
  │ вызывает зарегистрированный handler
  ▼
Seatrade.subscribe → GameService.tradeBuy('silk')
  │ обновляет MobX state оптимистично
  │ накапливает delta в BalanceSync
  ▼
(при undock) mitt.emit('game.undock')
  │
  ▼
GameService.undock() → BalanceSync.flushDock()
  │ requests(gameSchema).sync({ delta })
  ▼
Requests.request(config)
  │ axios instance (с Bearer token из localStorage)
  ▼
POST /api/game/sync  { delta: -120 }
  │
  ▼
бэкенд возвращает { gold: 80, game_over: false }
  │ runInAction(() => applyServerBalance(result))
  ▼
MobX обновляет player.gold → UI перерисовывается
```

---

## Режим моков

При `VITE_NODE_ENV=mock` адаптер подключает axios-mock-adapter поверх того же axios instance. Моки описаны в `adapter/seatrade/mocks.ts` и перехватывают запросы до того, как они уходят на сеть. Реальный бэкенд при этом не нужен.

`onNoMatch: 'passthrough'` в mock-адаптере пропускает запросы без мока на реальный сервер — это позволяет смешивать реальные и замоканные эндпоинты при разработке.
