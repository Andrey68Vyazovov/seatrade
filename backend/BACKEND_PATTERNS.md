# Backend — Основные паттерны

## Архитектура

Бэкенд построен по чистой архитектуре. Зависимости идут только внутрь:

```
presenter  →  usecases  →  domain
    ↓              ↓
services       interfaces  ←  infrastructure
```

| Слой | Путь | Что содержит |
|------|------|--------------|
| `domain` | `seatrade/domain/` | Сущности и value-objects — без зависимостей |
| `interfaces` | `seatrade/interfaces/` | ABC-контракты для репозиториев и сервисов |
| `infrastructure` | `seatrade/infrastructure/` | SQLAlchemy-репозитории, хэшеры, энкодеры |
| `services` | `seatrade/services/` | Прикладные сервисы (токены и т.п.) |
| `usecases` | `seatrade/usecases/` | Бизнес-сценарии, собирают зависимости |
| `presenter` | `seatrade/presenter/` | FastAPI-роутеры, Pydantic-схемы, сервер |
| `models` | `models/` | SQLAlchemy ORM-модели, Base, аннотации |
| `utils` | `utils/` | Config, DatabaseWorkerAsync, func_utils |
| `logs` | `logs/` | Аудит-лог, декоратор `custom_core_decorator` |
| `templates` | `templates/` | Шаблоны ответов для FastAPI-роутеров |

---

## 1. Доменная сущность

Сущности — чистые dataclass-ы без зависимостей от фреймворков.

```python
# seatrade/domain/vessels/entities/vessel.py
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class Vessel:
    name: str
    imo: str
    id: int | None = None
    is_active: bool = True
    created_at: datetime = field(default_factory=datetime.utcnow)
```

`id: int | None = None` — не задаётся вручную, присваивается базой при `INSERT`.

---

## 2. Интерфейс (ABC-контракт)

Каждый тип репозитория/сервиса описывает только контракт. Инфраструктура его реализует.

```python
# seatrade/interfaces/vessels_repository/vessels_repository.py
from abc import ABC, abstractmethod
from seatrade.domain.vessels.entities import Vessel


class VesselsRepository(ABC):
    @abstractmethod
    async def get_by_id(self, vessel_id: int) -> Vessel | None: ...

    @abstractmethod
    async def get_all(self) -> list[Vessel]: ...

    @abstractmethod
    async def create(self, vessel: Vessel) -> Vessel: ...

    @abstractmethod
    async def update(self, vessel: Vessel) -> Vessel: ...

    @abstractmethod
    async def delete(self, vessel_id: int) -> None: ...
```

```python
# seatrade/interfaces/vessels_repository/__init__.py
from .vessels_repository import VesselsRepository
```

---

## 3. ORM-модель (SQLAlchemy)

### models/_annotations.py — типизированные столбцы

Используй готовые `Annotated`-типы вместо raw `mapped_column`:

```python
from models._annotations import (
    BigintPrimaryKey,   # BIGINT PK + sequence
    TextColumn,         # TEXT nullable
    BoolColumn,         # BOOLEAN nullable
    IntegerColumn,      # INTEGER
    TimestampWTColumn,  # TIMESTAMP without timezone
    TimestampColumn,    # TIMESTAMP with timezone
    JsonbColumn,        # JSONB
    ListTextColumn,     # ARRAY(TEXT)
    ListJsonbColumn,    # ARRAY(JSONB)
)
```

### Создать ORM-модель

```python
# models/vessel.py
from sqlalchemy import Sequence
from sqlalchemy.orm import Mapped, mapped_column

from models._base_class import Base
from models._annotations import BigintPrimaryKey, TextColumn, BoolColumn, TimestampWTColumn


class VesselModel(Base):
    __tablename__ = "vessels"

    id: Mapped[BigintPrimaryKey] = mapped_column(Sequence("vessels_id_sequence"))
    name: Mapped[TextColumn] = mapped_column(nullable=False)
    imo: Mapped[TextColumn] = mapped_column(unique=True, nullable=False)
    is_active: Mapped[BoolColumn] = mapped_column(nullable=False, default=True)
    created_at: Mapped[TimestampWTColumn] = mapped_column(nullable=False)
```

Зарегистрировать в `models/__init__.py`:

```python
from .vessel import VesselModel
```

### as_dict()

`Base.as_dict()` сериализует ORM-объект в dict, убирая `_sa_instance_state`:

```python
row = await ...  # VesselModel
data = row.as_dict()                              # все поля
data = row.as_dict(fields_to_exclude=["created_at"])
data = row.as_dict(transform_dates=True)          # datetime → Unix timestamp (float)
```

---

## 4. Репозиторий (Infrastructure)

### SessionProvider

`SessionProvider` инкапсулирует `async_sessionmaker`. Передаётся в `BaseRepository`.

```python
# seatrade/infrastructure/repositories/vessels_repository/repository.py
from sqlalchemy import select

from seatrade.domain.vessels.entities import Vessel
from seatrade.interfaces.vessels_repository import VesselsRepository
from ..base import BaseRepository
from models.vessel import VesselModel


class PostgresVesselsRepository(BaseRepository, VesselsRepository):
    async def get_by_id(self, vessel_id: int) -> Vessel | None:
        async with self._get_session() as session:
            result = await session.execute(
                select(VesselModel).where(VesselModel.id == vessel_id)
            )
            row = result.scalar_one_or_none()
            return self._to_domain(row) if row else None

    async def create(self, vessel: Vessel) -> Vessel:
        async with self._get_session() as session:
            row = VesselModel(
                name=vessel.name,
                imo=vessel.imo,
                is_active=vessel.is_active,
                created_at=vessel.created_at,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return self._to_domain(row)

    @staticmethod
    def _to_domain(row: VesselModel) -> Vessel:
        return Vessel(
            id=row.id,
            name=row.name,
            imo=row.imo,
            is_active=row.is_active,
            created_at=row.created_at,
        )
```

> Репозиторий явно маппит ORM → domain через `_to_domain`. Не возвращай ORM-объекты за пределы инфраструктурного слоя.

---

## 5. DatabaseWorkerAsync

Альтернатива репозиторию для сервисных/аналитических запросов. Используется в `logs/` и утилитарных сервисах. Не смешивать с репозиторием одного домена.

```python
from utils.database_worker import DatabaseWorkerAsync

db = DatabaseWorkerAsync(engine)  # engine — create_async_engine(...)
```

### Выборка

```python
# Один класс — возвращает list[VesselModel]
rows = await db.custom_orm_select(
    cls_from=VesselModel,
    where_params=[VesselModel.is_active == True],
    order_by=[VesselModel.created_at.desc()],
    sql_limit=100,
)

# Несколько классов (JOIN) — возвращает list[Row]
rows = await db.custom_orm_select(
    cls_from=[VesselModel, UserModel],
    join_on=[(UserModel, VesselModel.owner_id == UserModel.id)],
    where_params=[VesselModel.imo == imo],
)

# return_unpacked=True — вернёт первый элемент если len == 1
row = await db.custom_orm_select(
    cls_from=VesselModel,
    where_params=[VesselModel.id == vessel_id],
    return_unpacked=True,
)
```

### Вставка

```python
# Без RETURNING
await db.custom_insert(cls_to=VesselModel, data=[{"name": "MV Arctic", "imo": "1234567"}])

# С RETURNING
rows = await db.custom_insert(
    cls_to=VesselModel,
    data=[{"name": "MV Arctic", "imo": "1234567"}],
    returning=VesselModel,
    return_unpacked=True,  # вернёт один объект
)
```

### Обновление

```python
await db.custom_update(
    cls_to=VesselModel,
    data={"name": "MV Polar"},
    where_params=[VesselModel.id == vessel_id],
)
```

### Удаление

```python
await db.custom_delete_all(
    cls_from=VesselModel,
    where_params=[VesselModel.is_active == False],
)
```

### Upsert

```python
await db.custom_upsert(
    cls_to=VesselModel,
    index_elements=["imo"],
    data=[{"imo": "1234567", "name": "MV Arctic"}],
    update_set=["name"],
)
```

> Все методы `DatabaseWorkerAsync` обёрнуты в `@retry_async(5)` — при ошибке повторяют до 5 раз.

---

## 6. Use Case

Use case оркестрирует домен через интерфейсы. Не знает о FastAPI и SQLAlchemy.

```python
# seatrade/usecases/vessels/usecase_builder.py
from dataclasses import dataclass
from seatrade.domain.vessels.entities import Vessel
from seatrade.interfaces.vessels_repository import VesselsRepository


@dataclass
class VesselsUseCases:
    create: "CreateVesselUseCase"
    get_all: "GetVesselsUseCase"


class CreateVesselUseCase:
    def __init__(self, vessels_repo: VesselsRepository) -> None:
        self._repo = vessels_repo

    async def execute(self, name: str, imo: str) -> Vessel:
        existing = await self._repo.get_by_imo(imo)
        if existing:
            raise ValueError("Vessel with this IMO already exists")
        return await self._repo.create(Vessel(name=name, imo=imo))


class GetVesselsUseCase:
    def __init__(self, vessels_repo: VesselsRepository) -> None:
        self._repo = vessels_repo

    async def execute(self) -> list[Vessel]:
        return await self._repo.get_all()


class VesselsUseCaseBuilder:
    def __init__(self, vessels_repo: VesselsRepository) -> None:
        self._repo = vessels_repo

    def build_use_cases(self) -> VesselsUseCases:
        return VesselsUseCases(
            create=CreateVesselUseCase(self._repo),
            get_all=GetVesselsUseCase(self._repo),
        )
```

Подключить в `UseCaseBuilder` (`seatrade/usecases/usecase_builder.py`):

```python
class UseCases(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    auth: AuthUseCases
    vessels: VesselsUseCases      # добавить


class UseCaseBuilder:
    def build_use_cases(self) -> UseCases:
        return UseCases(
            auth=...,
            vessels=VesselsUseCaseBuilder(self._vessels_repo).build_use_cases(),
        )
```

---

## 7. Presenter (FastAPI-роутер)

### Pydantic-схемы запроса/ответа

```python
# seatrade/presenter/api_server/routers/vessels/schema.py
from pydantic import BaseModel


class CreateVesselRequest(BaseModel):
    name: str
    imo: str


class VesselResponse(BaseModel):
    id: int
    name: str
    imo: str
    is_active: bool
```

### Роутер

```python
# seatrade/presenter/api_server/routers/vessels/router.py
from fastapi import APIRouter, HTTPException

from logs.log_worker import custom_core_decorator
from templates.responses import TemplateResponsesNamespace, TemplatesResponsesDataclass
from ..dependencies import usecases
from .schema import CreateVesselRequest, VesselResponse

vessels_router = APIRouter(prefix="/api/vessels", tags=["vessels"])


@vessels_router.get(
    "/",
    responses={**TemplatesResponsesDataclass.template_200, **TemplatesResponsesDataclass.template_500},
)
@custom_core_decorator
async def get_vessels():
    vessels = await usecases.vessels.get_all.execute()
    return TemplateResponsesNamespace.template_200(
        data=[VesselResponse(id=v.id, name=v.name, imo=v.imo, is_active=v.is_active).model_dump()
              for v in vessels]
    )


@vessels_router.post(
    "/",
    responses={**TemplatesResponsesDataclass.template_200, **TemplatesResponsesDataclass.template_400},
)
@custom_core_decorator
async def create_vessel(body: CreateVesselRequest):
    try:
        vessel = await usecases.vessels.create.execute(name=body.name, imo=body.imo)
    except ValueError as e:
        return TemplateResponsesNamespace.template_400({"status": str(e)})
    return TemplateResponsesNamespace.template_200(
        data=VesselResponse(id=vessel.id, name=vessel.name, imo=vessel.imo, is_active=vessel.is_active).model_dump()
    )
```

Подключить роутер в `server.py`:

```python
from .routers import auth_router, vessels_router  # добавить

app.include_router(auth_router)
app.include_router(vessels_router)              # добавить
```

### Формат ответов

| Метод | Код | Структура тела |
|-------|-----|----------------|
| `template_200(data)` | 200 | произвольный dict/list |
| `template_400(data)` | 400 | `{"status": "Invalid Request"}` |
| `template_401()` | 401 | `{"status": "Not Authenticated"}` |
| `template_403()` | 403 | `{"status": "Forbidden"}` |
| `template_404()` | 404 | `{"status": "Not Found"}` |
| `template_500(error_text)` | 500 | `{"status": "Internal Error", "description": "..."}` |

---

## 8. Декоратор аудит-лога

`@custom_core_decorator` обёртывает `core`-функцию роутера:
- сериализует kwargs (Pydantic→dict, UploadFile→метаданные)
- дропает `access_token` / `refresh_token` из лога
- перехватывает все непойманные исключения → возвращает `template_500`, пишет в `_error_log`
- пишет каждый вызов в `_out_log` (статус-код, app_name, call_params, user_id)

```python
from logs.log_worker import custom_core_decorator

@router.post("/some-endpoint")
@custom_core_decorator
async def some_endpoint(body: SomeRequest, user_id: int = Depends(get_current_user)):
    # user_id автоматически подтягивается в лог
    ...
    return TemplateResponsesNamespace.template_200(data={...})
```

> Декоратор должен быть **ближайшим** к функции (ниже `@router.XXX`). Функция должна возвращать `JSONResponse` — либо через `TemplateResponsesNamespace`, либо через `FastAPI.response_model`.

---

## 9. Конфигурация

`Config` читается из переменных окружения через `pydantic-settings`. Разделитель вложенности — `__`.

```env
POSTGRES_CONFIG__HOST=localhost
POSTGRES_CONFIG__PORT=5432
POSTGRES_CONFIG__USER=seatrade
POSTGRES_CONFIG__PASSWORD=secret
POSTGRES_CONFIG__DATABASE_NAME=seatrade_db

TOKENS_CONFIG__SECRET=supersecret
TOKENS_CONFIG__ACCESS_TOKEN_TTL_SECONDS=3600
TOKENS_CONFIG__REFRESH_TOKEN_TTL_SECONDS=2592000
```

Добавить новую группу настроек:

```python
# utils/config.py
class VesselsConfig(BaseModel):
    max_per_page: int = 100

class Config(BaseSettings):
    model_config = SettingsConfigDict(env_nested_delimiter="__")
    postgres_config: PostgresConfig
    tokens_config: TokensConfig
    vessels_config: VesselsConfig = VesselsConfig()  # с дефолтами
```

---

## 10. Добавить новый домен — пошагово

```
1. domain/   — создать entities/<entity>.py
2. interfaces/ — создать <domain>_repository/<domain>_repository.py
3. models/   — создать ORM-модель, зарегистрировать в models/__init__.py
4. infrastructure/repositories/<domain>_repository/ — реализовать репозиторий
5. usecases/<domain>/ — написать use cases, usecase_builder
6. usecases/usecase_builder.py — добавить в UseCases и UseCaseBuilder
7. presenter/api_server/routers/<domain>/ — router.py + schema.py
8. presenter/api_server/server.py — include_router(...)
9. start.py — создать репозиторий, передать в UseCaseBuilder
10. alembic/  — создать миграцию: alembic revision --autogenerate -m "add vessels"
```

---

## 11. Запуск и миграции

### Запуск локально

```bash
export PYTHONPATH="src:$PYTHONPATH"
python src/start.py
```

### Миграции

Alembic запускается автоматически при старте через FastAPI `lifespan` (см. `server.py`).

Создать миграцию вручную:

```bash
cd backend
alembic revision --autogenerate -m "add vessels table"
alembic upgrade head
```

> `env.py` в alembic должен импортировать `Base` из `models._base_class` и все ORM-модели, чтобы автогенерация видела их.

---

## 12. retry_async

Декоратор повторяет async-функцию при любом исключении с паузой 1 сек:

```python
from utils.func_utils import retry_async

@retry_async(3)
async def fetch_external_data():
    ...
```

---

## Шпаргалка: где что лежит

| Что | Куда |
|-----|------|
| Новая сущность | `seatrade/domain/<domain>/entities/<entity>.py` |
| ABC-контракт репозитория | `seatrade/interfaces/<domain>_repository/` |
| ORM-модель | `models/<domain>.py` + регистрация в `models/__init__.py` |
| Реализация репозитория | `seatrade/infrastructure/repositories/<domain>_repository/` |
| Use cases | `seatrade/usecases/<domain>/usecase_builder.py` |
| Роутер | `seatrade/presenter/api_server/routers/<domain>/router.py` |
| Pydantic-схемы роутера | `seatrade/presenter/api_server/routers/<domain>/schema.py` |
| Шаблоны ответов | `templates/responses.py` → `TemplateResponsesNamespace` |
| Аудит-лог | `logs/log_worker.py` → `@custom_core_decorator` |
| Утилиты БД (сервисные) | `utils/database_worker.py` → `DatabaseWorkerAsync` |
| Конфиг | `utils/config.py` → `Config` |
| Сборка приложения | `start.py` |
