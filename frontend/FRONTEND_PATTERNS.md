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

## 3. React Query — запросы и мутации

Все хуки живут в `src/application/modules/<module>/api/`.

### queries.ts

```ts
// src/application/modules/vessels/api/queries.ts
import { useQuery } from '@tanstack/react-query'
import { mitt } from '@/adapter/events'
import type { VesselFilters } from '@/adapter/types'

export const vesselsQueryKey = (filters: VesselFilters) => ['vessels', filters]

export const useVesselsQuery = (filters: VesselFilters) =>
  useQuery({
    queryKey: vesselsQueryKey(filters),
    queryFn: () => mitt.emit('vessels.read', filters),
  })
```

### mutations.ts

```ts
// src/application/modules/vessels/api/mutations.ts
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { mitt } from '@/adapter/events'
import { vesselsQueryKey } from './queries'

export const useCreateVesselMutation = () => {
  const qc = useQueryClient()

  return useMutation({
    mutationFn: (input: { name: string; imo: string }) =>
      mitt.emit('vessels.create', input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['vessels'] })
    },
  })
}
```

### Использование в компоненте

```tsx
const { data, isLoading } = useVesselsQuery({ page: 1, page_size: 20 })
const { mutate: createVessel, isPending } = useCreateVesselMutation()
```

---

## 4. Сторы (MobX-Keystone)

Сторы используются для локального состояния модулей, которое нужно реактивно наблюдать в нескольких компонентах.

### Простой стор модуля

```ts
// src/application/modules/vessels/store.ts
import { computed } from 'mobx'
import { Model, model, modelAction, prop } from 'mobx-keystone'

@model('VesselsStore')
class VesselsStore extends Model({
  selectedId: prop<string | null>(null),
  searchQuery: prop(''),
}) {
  @computed
  get hasSelection() {
    return this.selectedId !== null
  }

  @modelAction
  select(id: string | null) {
    this.selectedId = id
  }

  @modelAction
  setSearch(query: string) {
    this.searchQuery = query
  }
}

const store = new VesselsStore({})

export { VesselsStore }
export default store
```

### Подключение к React (observer)

```tsx
import { observer } from 'mobx-react-lite'
import store from './store'

const VesselsList = observer(() => {
  return (
    <div>
      <input
        value={store.searchQuery}
        onChange={(e) => store.setSearch(e.target.value)}
      />
      {store.hasSelection && <span>Выбрано: {store.selectedId}</span>}
    </div>
  )
})
```

### Base-модель (для сложных моделей с lifecycle)

`Base` из `@/library/models/base/base.ts` даёт `mount/unmount`, `init()`, подписки. Используй когда модель сама загружает данные при монтировании.

```ts
import { model, modelFlow, _async, _await } from 'mobx-keystone'
import { Base } from '@/library/models'

type Params = { vesselId: string }

@model('VesselDetailStore')
class VesselDetailStore extends Base<Params>() {
  override init = _async(function* (this: VesselDetailStore) {
    // вызывается автоматически при mount()
    // const data = yield* _await(fetchVessel(this.params.vesselId))
  })
}
```

```tsx
// В компоненте:
useEffect(() => {
  vesselStore.mount({ vesselId: id })
  return () => vesselStore.unmount()
}, [id])
```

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

---

## 7. Модуль — полная структура

Модуль объединяет всё для одного домена в application-слое:

```
src/application/modules/vessels/
├── vessels.tsx          # корневой компонент страницы (lazy entry)
├── store.ts             # MobX-стор модуля (если нужен локальный стейт)
├── api/
│   ├── queries.ts       # useQuery хуки
│   ├── mutations.ts     # useMutation хуки
│   └── index.ts
├── ui/
│   ├── vessels-table.tsx    # компоненты с бизнес-логикой
│   ├── vessel-form.tsx
│   └── index.ts
└── index.ts             # публичный экспорт модуля
```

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

## Шпаргалка: где что лежит

| Что | Куда |
|-----|------|
| Новый эндпоинт | `adapter/seatrade/<domain>/schema.ts` |
| Маппинг DTO→domain | `adapter/seatrade/<domain>/mapper.ts` |
| Сервис с состоянием | `adapter/seatrade/<domain>/service.ts` |
| Событие шины | `adapter/events.ts` + `seatrade/seatrade.ts` |
| Новый тип | `adapter/types/types.ts` |
| useQuery / useMutation | `application/modules/<domain>/api/` |
| Локальный стор | `application/modules/<domain>/store.ts` |
| Страница | `application/screens/<page>.tsx` |
| Примитивный UI | `library/ui/<component>.tsx` |
| Хук | `library/hooks/use-<name>.ts` |
| Утилита | `library/utils/` |
