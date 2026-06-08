# Frontend — Основные паттерны

## Архитектура

Фронтенд разделён на три слоя. Зависимости идут только в одну сторону:

```
library   ←   adapter   ←   application
(утилиты,     (API,          (UI, модули,
 UI, модели)   сервисы,       роутер,
               события)       сторы)
```

| Слой | Путь | Что содержит |
|------|------|--------------|
| `library` | `src/library/` | UI-примитивы, утилиты, API-клиент, модели MobX — не знает об остальных слоях |
| `adapter` | `src/adapter/` | Сервисы данных, схемы API, шина событий Mitt — не знает об `application` |
| `application` | `src/application/` | Страницы, модули, роутер, провайдеры — пользуется всеми слоями |

Псевдонимы путей (tsconfig.app.json):
```ts
@/library/*   → src/library/*
@/adapter/*   → src/adapter/*
@/application/* → src/application/*
```

---

## Организация импортов

Форсируется ESLint (`eslint-plugin-simple-import-sort`, правило `simple-import-sort/imports`), чинится автоматически на `eslint --fix`. Вручную следить не нужно — но порядок такой: три группы через пустую строку.

```ts
import { observer } from 'mobx-react-lite'        // 1. внешние пакеты (node_modules)
import { useEffect } from 'react'

import { stores } from '@/application/core/root/stores'  // 2. alias-импорты @/ (по алфавиту)
import { Button } from '@/library/ui/button'

import { GoodForm, GoodsTable } from './ui'        // 3. относительные (../, ./)
```

- Внутри каждой группы — **сортировка по алфавиту** пути модуля (не по слоям).
- `import type` **не** выделяется в отдельный блок — стоит по алфавиту вперемешку с обычными импортами своей группы.
- Параметры/переменные с префиксом `_` не считаются ошибкой `no-unused-vars` (`_call`, `_mocks`) — конвенция «намеренно не используется».

---

## Коммиты

**Атомарность:** один коммит = одно логическое изменение, не ломающее сборку. Фича из нескольких частей → несколько коммитов в порядке зависимости. Механические диффы (форматирование, сортировка импортов, переименования) — **всегда отдельным** коммитом от логики, чтобы не топить ревью.

**Формат:** `type(scope): summary`
- `summary` — императив, нижний регистр, без точки в конце, ≤ ~72 символов
- тело (опц.) объясняет **почему**, перенос ~72
- футер — `Co-Authored-By: Claude ...`

| type | когда |
|---|---|
| `feat` | новая функциональность |
| `fix` | исправление бага |
| `refactor` | изменение кода без смены поведения и без новой фичи |
| `perf` | оптимизация производительности |
| `style` | форматирование, импорты, пробелы — без логики |
| `docs` | только документация (`*.md`, комментарии) |
| `test` | только тесты |
| `build` | сборка, зависимости, тулинг (Dockerfile, vite, eslint, husky, `package.json`) |
| `chore` | прочая рутина (`.gitignore`, служебные файлы) |
| `revert` | откат коммита |

**Scope:** верхнеуровневый — `frontend`, `backend`, `repo` (корневые/кросс-вещи). Допустим уточнённый, если коммит про один модуль: `frontend/admin`, `frontend/game`.

Процесс работы со мной (Claude) по команде «закоммить» — см. [CONTEXT.md](../CONTEXT.md) → «Коммиты».

---

## Типы и константы

- **Const-object pattern вместо TS enum** (`erasableSyntaxOnly` запрещает native enum):
  ```ts
  export const PHASE = { Title: 'title', Playing: 'playing' } as const
  export type GamePhase = typeof PHASE[keyof typeof PHASE]
  ```
  Референсы: `PHASE`, `PIRATE_MODE`, `TOAST_KIND` в `adapter/types/types.ts`.
- **`as const` для config-объектов** + явная аннотация `number` на полях класса, инициализируемых числом из такого объекта (иначе TS сузит тип до литерала `12`).
- **Namespace-объекты для групп констант** — `PIRATE.chaseRange`, не `PIRATE_CHASE_RANGE`: короткий импорт, контекст в имени, лучше автодополнение.
- **`prefer-const` строго** — `let` только для того, что реально мутируется.
- **Избегать `any`** — точные типы, `unknown` + narrowing или дженерики.

---

## Стили (дизайн-токены)

Тема (`application/core/styles/index.css`, блок `@theme`) — **единственный источник** дизайн-величин: цвета, размеры шрифта, трекинг, layout-размеры, радиусы. Идея: при новом компоненте смотрим в тему, есть ли нужный токен, а не грепаем кодовую базу «где-то уже было такое значение».

- **Никаких arbitrary `[...]` в разметке.** Любая величина — из токена `@theme` (`text-label`, `tracking-caps`, `max-w-admin`, `bg-surface`, ...).
- **Нет нужного значения → сначала добавь токен** в `@theme`, потом верстай. Не вкорячивай `[...]`.
- **Повторяющиеся комбинации классов** (капс-лейбл, кнопка-иконка) — выноси в `@utility` (см. `caps-label`), а не копируй строку `className`.
- **Tailwind-scale утилиты — это уже шкала, ок:** `px-6`, `mb-6`, `gap-1`, `text-2xl`, `rounded-sm`. Под запретом именно `[...]` с величинами, а не стандартная шкала.
- **CSS-ключевые слова** (`font-[inherit]`, `w-[auto]`) — не дизайн-величины, в `[...]` допустимы.
- **`className` пишем инлайн в JSX**, не выносим в module-level константы (`const headCls = "..."`). Повторяющийся набор классов — это `@utility`, а не строковая константа в `.tsx`.
- **Таблицы** — generic `Table` из `library/ui` (конфиг `columns` + `rows`), не верстать руками. Единый `grid-template-columns` на шапку и строки → колонки выровнены by construction. Доменные колонки/ячейки описывает модуль через `Column<T>` (см. `admin/ui/goodsTable.tsx`).

Namespace токенов v4: `--color-*` → цвета, `--text-*` → размер шрифта, `--tracking-*` → letter-spacing, `--container-*` → `max-w-*`, `--spacing-*` → отступы/размеры, `--radius-*` → скругления.

---

## 1. Шина событий (Mitt)

`src/adapter/events.ts` описывает контракт между адаптером и application-слоем. Каждое событие — это типизированная функция.

### Добавить новое событие

**1. Объявить сигнатуру в `events.ts`:**

```ts
// src/adapter/events.ts
export type Events = {
  // ... существующие
  'vessels.read':   (filters: VesselFilters) => Promise<IVessels>
  'vessels.create': (input: VesselCreateInput) => Promise<IVessel>
}
```

**2. Зарегистрировать в `seatrade/seatrade.ts`:**

```ts
private subscribe = () => {
  // ...
  mitt.on('vessels.read',   this.services.vessels.read)
  mitt.on('vessels.create', this.services.vessels.create)
}
```

**3. Использовать в application:**

```ts
// mutations.ts или queries.ts
const data = await mitt.emit('vessels.read', filters)
```

> `mitt.emit` бросит ошибку если обработчик не зарегистрирован — это намеренно, чтобы не пропустить незарегистрированный сервис.

---

## 2. Адаптер — новый сервис

Каждый домен живёт в `src/adapter/seatrade/<domain>/` и состоит из четырёх файлов.

### schema.ts — описание эндпоинтов

```ts
// src/adapter/seatrade/vessels/schema.ts
import type { EndpointSpec, RequestInput } from '@/library/api'
import type { IVessel, IVessels } from '@/adapter/types'

export const schema = {
  list: {
    url: 'vessels',
    method: 'get',
    request: undefined as RequestInput<never, { page: number; page_size: number }, never>,
    response: undefined as unknown as IVessels,
  } satisfies EndpointSpec,

  getById: {
    url: 'vessels/{id}',           // path-параметр в фигурных скобках
    method: 'get',
    request: undefined as RequestInput<{ id: string }, never, never>,
    response: undefined as unknown as IVessel,
  } satisfies EndpointSpec,

  create: {
    url: 'vessels',
    method: 'post',
    request: undefined as RequestInput<never, never, { name: string; imo: string }>,
    response: undefined as unknown as IVessel,
  } satisfies EndpointSpec,
}
```

`RequestInput<Path, Query, Body>` — хелпер-тип. Передавай `never` для неиспользуемых частей. Если только одна из частей — `Requests` передаёт её напрямую без обёртки `{ body: ... }`.

### mapper.ts — маппинг DTO → внутренние типы

Используй только когда ответ API отличается от внутреннего типа. Если совпадает — `response` в схеме просто указывает на внутренний тип напрямую.

```ts
// src/adapter/seatrade/vessels/mapper.ts
import type { DtoVessel } from '@/adapter/types/dto-seatrade'
import type { IVessel } from '@/adapter/types'

export const toVessel = (dto: DtoVessel): IVessel => ({
  id: dto.vessel_id,
  name: dto.vessel_name,
  imo: dto.imo_number,
})
```

Тогда в схеме:

```ts
getById: {
  url: 'vessels/{id}',
  method: 'get',
  request: undefined as RequestInput<{ id: string }>,
  response: (raw: DtoVessel) => toVessel(raw),   // функция = маппер
} satisfies EndpointSpec,
```

### service.ts — MobX-сервис с ResourceState

Паттерн одинаков для всех сервисов: `ResourceState` + `makeAutoObservable` + методы `setLoading / setData / setError`.

```ts
// src/adapter/seatrade/vessels/service.ts
import { makeAutoObservable } from 'mobx'

import type { IVessel, IVessels, ResourceState } from '@/adapter/types'
import type { IError } from '@/library/api'

import { requests } from '../setup'
import { createResourceState } from '../state'
import { schema } from './schema'

const api = requests(schema)

class VesselsService {
  public state: ResourceState<IVessels, IError> = createResourceState<IVessels>()

  constructor() {
    makeAutoObservable(this)
  }

  get data() { return this.state.data }

  private setLoading = () => { this.state = { ...this.state, status: 'loading', error: null } }
  private setData   = (data: IVessels) => { this.state = { data, status: 'ready', error: null }; return data }
  private setError  = (error: IError) => { this.state = { ...this.state, status: 'error', error } }

  init    = async () => {}
  destroy = async () => { this.state = createResourceState<IVessels>() }

  read = async (filters: VesselFilters) => {
    this.setLoading()
    try {
      return this.setData(await api.list(filters))
    } catch (error) {
      this.setError(error as IError)
      throw error
    }
  }
}

export { VesselsService }
```

### Подключить к Seatrade

```ts
// src/adapter/seatrade/seatrade.ts
import { VesselsService } from './vessels'

class Seatrade implements IAdapter {
  private services = {
    // ...
    vessels: new VesselsService(),
  }

  public get vessels() { return this.services.vessels.data }

  public init = async () => {
    // ...
    await this.services.vessels.init()
  }

  private subscribe = () => {
    // ...
    mitt.on('vessels.read', this.services.vessels.read)
  }
}
```

### Расширить IAdapter и Adapter

```ts
// src/adapter/adapter.ts
export abstract class IAdapter {
  // ...
  public abstract get vessels(): IVessels | null
}

class Adapter implements IAdapter {
  @computed get vessels() { return this.instance.vessels }
}
```

### Добавить типы

```ts
// src/adapter/types/types.ts
export type IVessel = { id: string; name: string; imo: string }
export type IVessels = { list: IVessel[]; total: number }
export type VesselFilters = { page: number; page_size: number }
```

---

## 3. Модуль с данными — MobX Store + View + Event Bus

Основной паттерн для любого модуля с CRUD или серверными данными. Состоит из трёх файлов в `application/modules/<domain>/`.

### store.ts — MobX store

Хранит доменные данные и UI-состояние. Все операции с сервером — через `mitt.emit`.

```ts
// src/application/modules/vessels/store.ts
import { makeAutoObservable, runInAction } from 'mobx'
import { mitt } from '@/adapter/events'
import type { IVessel } from '@/adapter/types'
import { view } from './view'

class VesselsStore {
  vessels: IVessel[] = []
  loading = false
  error: string | null = null

  constructor() { makeAutoObservable(this) }

  get view() {
    return view(this.vessels, this.loading, this.error, {
      onDelete: this.delete,
    })
  }

  init = async () => {
    runInAction(() => { this.loading = true })
    try {
      const vessels = await mitt.emit('vessels.list')
      runInAction(() => { this.vessels = vessels })
    } finally {
      runInAction(() => { this.loading = false })
    }
  }

  delete = async (id: string) => {
    await mitt.emit('vessels.delete', id)
    runInAction(() => { this.vessels = this.vessels.filter(v => v.id !== id) })
  }
}

export const vesselsStore = new VesselsStore()
```

### view.ts — трансформация домен → UI

Чистая функция: компонент никогда не видит доменные типы напрямую.

```ts
// src/application/modules/vessels/view.ts
import type { IVessel } from '@/adapter/types'

export type UIVesselRow = {
  id:   string
  name: string
  imo:  string
}

export type VesselsView = {
  loading:  boolean
  vessels:  UIVesselRow[]
  error:    string | null
  onDelete: (id: string) => Promise<void>
}

export function view(
  vessels: IVessel[],
  loading: boolean,
  error:   string | null,
  actions: { onDelete: (id: string) => Promise<void> }
): VesselsView {
  return {
    loading,
    error,
    vessels: vessels.map(v => ({ id: v.id, name: v.name, imo: v.imo_number })),
    ...actions,
  }
}
```

### Компонент — observer

```tsx
// src/application/modules/vessels/vessels.tsx
import { useEffect } from 'react'
import { observer } from 'mobx-react-lite'
import { vesselsStore } from './store'

const VesselsList = observer(() => {
  useEffect(() => { vesselsStore.init() }, [])

  const { loading, vessels, error, onDelete } = vesselsStore.view

  if (loading) return <div>Загрузка...</div>
  if (error)   return <div>{error}</div>

  return (
    <ul>
      {vessels.map(v => (
        <li key={v.id}>
          {v.name} — {v.imo}
          <button onClick={() => onDelete(v.id)}>Удалить</button>
        </li>
      ))}
    </ul>
  )
})

export { VesselsList }
```

> React Query (`useQuery` / `useMutation`) допустим только для **fire-and-forget** случаев без локального стейта (например, мутации при логине). Для модулей с данными — только MobX store.

---

## 4. Сторы (MobX + Base lifecycle)

Все сторы модулей наследуют `Base` из `@/library/models`. Это даёт:
- **Идемпотентный `mount()`** — повторный вызов игнорируется
- **Автоматический сброс** состояния на `unmount()`
- **Флаги `mounted`/`initialized`** для отображения загрузки
- **React StrictMode safe** — двойной mount/unmount обрабатывается корректно

### Паттерн стора

```ts
import { makeAutoObservable, runInAction } from 'mobx'
import { Base } from '@/library/models'
import { mitt } from '@/adapter/events'
import { view } from './view'

class VesselsStore extends Base {
  vessels: IVessel[] = []
  formError: string | null = null

  constructor() {
    super()
    makeAutoObservable(this)  // вызывается в leaf-классе, не в Base
  }

  get view() {
    return view(this.vessels, this.formError, {
      onDelete: this.delete,
    })
  }

  // Base вызывает init() автоматически при mount()
  protected async init() {
    const vessels = await mitt.emit('vessels.list')
    runInAction(() => { this.vessels = vessels })
  }

  // Base вызывает resetState() при unmount()
  protected resetState() {
    this.vessels  = []
    this.formError = null
  }

  delete = async (id: string) => {
    try {
      await mitt.emit('vessels.delete', id)
      runInAction(() => { this.vessels = this.vessels.filter(v => v.id !== id) })
    } catch { /* silent */ }
  }
}

export const vesselsStore = new VesselsStore()
```

### Подключение в компоненте

```tsx
const VesselsList = observer(() => {
  useEffect(() => {
    vesselsStore.mount()
    return vesselsStore.unmount   // ← cleanup обязателен
  }, [])

  if (!vesselsStore.mounted)      return null       // ещё не запущен
  if (!vesselsStore.initialized)  return <Loader /> // загружается

  const { vessels, onDelete } = vesselsStore.view
  return <ul>{vessels.map(v => ...)}</ul>
})
```

### Правила

- `makeAutoObservable(this)` — только в leaf-классе, не в Base
- `protected async init()` — загрузка данных, вызывается Base автоматически
- `protected resetState()` — сброс domain-state, вызывается Base при `unmount()`
- `Base.error` — ошибка инициализации (сеть упала при загрузке)
- `formError` / `mutationError` — ошибки мутаций, именуются явно
- Стор — singleton: `export const store = new Store()`
- Все мутации состояния внутри `runInAction()`

---

## 5. UI-компоненты (library/ui)

### Использование готовых примитивов

Все примитивы экспортируются из `@/library/ui`:

```tsx
import { Button } from '@/library/ui/button'
import { Input } from '@/library/ui/input'
import { Card } from '@/library/ui/card'
import { Badge } from '@/library/ui/badge'
import { Spinner } from '@/library/ui/spinner'
```

`Button` поддерживает варианты через CVA:

```tsx
<Button variant="outline" size="sm">Отмена</Button>
<Button variant="destructive">Удалить</Button>
<Button asChild><a href="/vessels">Суда</a></Button>
```

### Создать новый UI-компонент

Компоненты в `library/ui` — stateless-примитивы без бизнес-логики. Паттерн: CVA + `cn` + `data-slot`.

```tsx
// src/library/ui/status-badge.tsx
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/library/utils'

const statusVariants = cva('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', {
  variants: {
    status: {
      active:   'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-600',
      error:    'bg-red-100 text-red-700',
    },
  },
  defaultVariants: { status: 'active' },
})

type Props = React.HTMLAttributes<'span'> & VariantProps<typeof statusVariants>

function StatusBadge({ status, className, ...props }: Props) {
  return (
    <span
      data-slot='status-badge'
      className={cn(statusVariants({ status }), className)}
      {...props}
    />
  )
}

export { StatusBadge }
```

> Компоненты в `library/ui` **не импортируют** ничего из `@/adapter` или `@/application`.  
> Компоненты с бизнес-логикой (используют стор или mitt) → `src/application/modules/<module>/ui/`.

### cn — утилита для классов

```ts
import { cn } from '@/library/utils'

cn('base-class', isActive && 'active', className)
// → twMerge(clsx(...))
```

---

## 6. Добавить страницу и маршрут

**1. Создать screen:**

```tsx
// src/application/screens/vessels.tsx
function VesselsPage() {
  return <div>Суда</div>
}
export { VesselsPage }
```

**2. Добавить в `screens/index.ts`:**

```ts
export { VesselsPage } from './vessels'
```

**3. Добавить маршрут в `router-endpoints.ts`:**

```ts
const routes = {
  // ...
  vessels: {
    root: '/vessels',
    path: '/vessels',
    label: 'Суда',
  },
} as const
```

**4. Подключить в `routes.tsx`:**

```tsx
import { VesselsPage } from '@/application/screens'

// внутри children защищённого роутера:
{
  path: routes.vessels.path,
  element: <VesselsPage />,
},
```

**5. Добавить в сайдбар (`layout.tsx`):**

```ts
import { Ship } from 'lucide-react'

const sidebar = [
  // ...
  { title: 'Суда', url: routes.vessels.root, icon: Ship },
]
```

### Lazy-загрузка страниц

Страницы-модули подключаются через `React.lazy()` + `<Suspense fallback={<Loader/>}>` — игрок не качает admin-код, admin не качает game-код. Так уже сделано для `MainPage`/`AdminPage` в `routes.tsx`:

```tsx
const AdminPage = lazy(() => import('@/application/modules/admin/admin').then(m => ({ default: m.AdminPage })))
// ...
element: <Suspense fallback={<Loader />}><AdminPage /></Suspense>
```

**Правило:** каждый новый тяжёлый модуль уровня страницы — через `lazy()`. Вендорные пакеты выносятся в отдельный чанк через `build.rollupOptions.output.manualChunks` в `vite.config.ts` (сейчас так вынесен `@tanstack/react-query`).

---

## 7. Модуль — полная структура

Модуль объединяет всё для одного домена в application-слое:

```
src/application/modules/vessels/
├── vessels.tsx      # корневой observer-компонент (lazy entry)
├── store.ts         # MobX store — данные + UI-стейт + mitt.emit
├── view.ts          # чистая функция домен → UI типы
├── ui/
│   ├── vessels-table.tsx    # stateless компоненты (принимают UI-типы из view)
│   ├── vessel-form.tsx
│   └── index.ts
└── index.ts         # публичный экспорт модуля
```

Со стороны адаптера:

```
src/adapter/seatrade/<domain>/
├── schema.ts        # описание эндпоинтов
├── service.ts       # обрабатывает события, вызывает API
└── index.ts
```

Связующее звено — `events.ts` (контракт) и `seatrade.ts` (регистрация mitt.on).

---

## 8. Мок-данные (dev:mock режим)

При запуске `yarn dev:mock` Vite устанавливает `config.mock = true` и `Mocks` перехватывает все запросы через axios-mock-adapter.

```ts
// src/adapter/seatrade/mocks.ts
import type { Mocks } from '@/library/api'
import { schema as vesselsSchema } from './vessels/schema'

export default (mocks: Mocks) => {
  mocks.on(vesselsSchema, {
    list: () => ({
      list: [{ id: '1', name: 'MV Arctic', imo: '1234567' }],
      total: 1,
    }),
    getById: ({ id }) => ({ id, name: 'MV Arctic', imo: '1234567' }),
    create: (input) => ({ id: crypto.randomUUID(), ...input }),
  })
}
```

`mocks.on(schema, handlers)` — handler получает уже нормализованный request-объект (path/query/body распакованы).

---

## 9. Генерация типов из OpenAPI

Положи `openapi.yml` в `public/data/` и запусти:

```bash
yarn generate-api
# генерирует src/adapter/types/dto-seatrade.ts
```

Затем используй DTO-типы в схемах адаптера и маперах. Тип-префикс `Dto` добавляется автоматически.

---

## Game-модуль (сервисы и системы)

- **Сервис в адаптере = state + commands + lifecycle (`init`/`destroy`).** Растёт — выделяй подсистемы в `systems/`.
- **Подсистема (game system) = инкапсулированный state + чистый `tick(dt, ...) → result`.** `GameService` применяет результат.
- **Все таймеры — внутри своих систем**, не в `GameService`.
- **Игровые константы — только в `adapter/seatrade/game/config/`** (namespace-объекты, см. «Типы и константы»). Магические числа в логике запрещены.
- **Тексты UI — в `config/messages.ts`**, не инлайн. Готово к i18n.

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

| Переменная | Назначение |
|---|---|
| `VITE_API_URL` | базовый URL API |
| `VITE_APP_NAME` | имя приложения |
| `VITE_DEBUG_STORE` | `true` — логировать экшены и мутации сторов в консоль (см. `core/root/debug.ts`). Опциональна (по умолчанию `false`). Локально включается в `frontend/.env`, в docker — `VITE_DEBUG_STORE=true docker compose build frontend` |

---

## Шпаргалка: где что лежит

| Что | Куда |
|-----|------|
| Новый эндпоинт | `adapter/seatrade/<domain>/schema.ts` |
| Сервис (обработчик событий) | `adapter/seatrade/<domain>/service.ts` |
| Событие шины | `adapter/events.ts` + регистрация в `seatrade/seatrade.ts` |
| Маппинг DTO→domain | `adapter/seatrade/<domain>/mapper.ts` |
| Новый тип | `adapter/types/types.ts` |
| MobX store модуля | `application/modules/<domain>/store.ts` |
| View-функция | `application/modules/<domain>/view.ts` |
| Observer-компонент | `application/modules/<domain>/<name>.tsx` |
| Stateless UI | `application/modules/<domain>/ui/<name>.tsx` |
| Примитивный UI без домена | `library/ui/<component>.tsx` |
| Токен/сессия | `adapter/seatrade/token-storage.ts` |
| Утилита | `library/utils/` |
