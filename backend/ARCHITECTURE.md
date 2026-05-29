# Backend Architecture

## Обзор

Бэкенд построен на FastAPI + SQLAlchemy (asyncpg) + PostgreSQL. Архитектура следует принципу чистой архитектуры: бизнес-логика не зависит от HTTP-фреймворка или конкретной СУБД — зависимости всегда направлены внутрь.

```
src/
├── seatrade/
│   ├── domain/          # сущности и value objects — чистая логика без зависимостей
│   ├── interfaces/      # абстрактные интерфейсы репозиториев и сервисов
│   ├── infrastructure/  # реализации: PostgreSQL, Argon2, HMAC encoder
│   ├── services/        # TokensService — работа с токенами
│   ├── usecases/        # бизнес-сценарии (register, login)
│   └── presenter/       # FastAPI routers, Pydantic схемы, HTTP-сервер
├── utils/               # Config (pydantic-settings)
└── start.py             # точка входа, сборка зависимостей
```

---

## Запуск и сборка зависимостей

`start.py` — единственное место, где собираются все зависимости. Никакого DI-контейнера нет — явный ручной wiring:

```python
config = Config()                                    # из переменных окружения
session_provider = SessionProvider(db_config)        # пул соединений с PostgreSQL
users_repo = PostgresUsersRepository(session_provider)
password_hasher = Argon2PasswordHasher()
token_encoder = HMACTokenEncoder(TokenEncoderConfig(secret=config.tokens_config.secret))
tokens_service = TokensService(token_encoder, tokens_service_config)

usecases = UseCaseBuilder(...).build_use_cases()
server = APIServer(usecases=usecases, tokens_service=tokens_service, engine=engine)
await server.run()
```

При старте сервера через lifespan FastAPI автоматически запускает `alembic upgrade head` — миграции применяются перед тем, как начать принимать запросы.

### Конфигурация

Переменные окружения читаются через `pydantic-settings`. Разделитель `__` позволяет задавать вложенные структуры:

```
POSTGRES_CONFIG__HOST=db
POSTGRES_CONFIG__PORT=5432
POSTGRES_CONFIG__USER=seatrade
POSTGRES_CONFIG__PASSWORD=secret
POSTGRES_CONFIG__DATABASE_NAME=seatrade

TOKENS_CONFIG__SECRET=hmac-secret
TOKENS_CONFIG__ACCESS_TOKEN_TTL_SECONDS=3600
TOKENS_CONFIG__REFRESH_TOKEN_TTL_SECONDS=86400
```

---

## Слои

### `domain`

Чистые Python-классы без зависимостей на SQLAlchemy или HTTP. Содержат только данные и инварианты:

- `User` — сущность пользователя (id, username, password_hash, email, is_active, created_at)
- `Tokens` — пара access_token + refresh_token
- `AccessToken` — value object с полем `user_id`, получается при декодировании токена

### `interfaces`

Абстрактные базовые классы (ABC) для инфраструктурных зависимостей. Use cases зависят только от интерфейсов, а не от конкретных реализаций:

- `UsersRepository` — методы `get_by_id`, `get_by_username`, `create`, `update`, `delete`
- `PasswordHasher` — методы `hash(password)` и `verify(password, hash)`
- `TokenEncoder` — методы `encode(user_id)` и `decode(token)`

### `infrastructure`

Конкретные реализации интерфейсов:

**`PostgresUsersRepository`** — работа с БД через SQLAlchemy async sessions. Каждый метод открывает свою сессию через `SessionProvider`, выполняет запрос и закрывает сессию.

**`Argon2PasswordHasher`** — хеширование паролей через библиотеку argon2-cffi.

**`HMACTokenEncoder`** — кастомный токен на HMAC-SHA256 (без JWT):

```
токен = base64url({"user_id": "42"}) + "." + hmac_sha256(payload, secret)
```

При декодировании проверяет подпись через `hmac.compare_digest` (защита от timing attack), затем возвращает `AccessToken` с `user_id`.

### `services/tokens_service`

Сервис высокого уровня над `TokenEncoder`. Знает о TTL и генерации refresh-токенов:

- `create_tokens(user_id)` — создаёт пару токенов, возвращает `Tokens`
- `decode_access_token(token)` — декодирует и возвращает `AccessToken`

### `usecases`

Бизнес-сценарии. Каждый use case — отдельный класс с единственным методом `execute`.

**`RegisterUseCase.execute(username, password)`**:
1. Проверяет, что пользователь с таким `username` не существует
2. Хеширует пароль
3. Создаёт `User` и сохраняет в репозиторий
4. Возвращает `Tokens`

**`LoginUseCase.execute(username, password)`**:
1. Ищет пользователя по `username`
2. Проверяет пароль через `PasswordHasher.verify`
3. Возвращает `Tokens`

Оба use case бросают `ValueError` при ошибке — роутер перехватывает и конвертирует в HTTP 400/401.

---

## API: реализованные ручки

Сервер слушает на порту `9100`. Документация доступна по `/api/docs` (Swagger UI).

### Auth — `/api/auth`

---

#### `POST /api/auth/register`

Регистрация нового пользователя.

**Request body:**
```json
{ "username": "string", "password": "string" }
```

Валидация: `username` и `password` должны быть длиннее 3 символов.

**Response `200`:**
```json
{ "access_token": "string", "token_type": "bearer" }
```

**Ошибки:**
- `400` — пользователь с таким `username` уже существует или не прошла валидация

---

#### `POST /api/auth/login`

Аутентификация существующего пользователя.

**Request body:**
```json
{ "username": "string", "password": "string" }
```

**Response `200`:**
```json
{ "access_token": "string", "token_type": "bearer" }
```

**Ошибки:**
- `401` — неверные credentials или не прошла валидация

---

### Game — `/api/game`

Все game-ручки требуют авторизации. Токен передаётся в заголовке:

```
Authorization: Bearer <access_token>
```

Зависимость `get_current_user_id` (FastAPI `Depends`) извлекает `user_id` из токена:

```python
def get_current_user_id(authorization: str = Header(...)) -> str:
    token = authorization.removeprefix("Bearer ")
    access_token = dependencies.tokens_service.decode_access_token(token)
    return access_token.user_id  # строка с числовым id
```

При невалидном или отсутствующем токене — `401`.

---

#### `POST /api/game/start`

Начало новой игровой сессии. Сбрасывает баланс игрока до начального значения (200 золота).

**Request body:** нет

**Response `200`:**
```json
{ "gold": 200 }
```

Вызывается фронтендом при каждом `game.start` и `game.reset`. Баланс хранится в памяти процесса (не в БД) — при перезапуске сервера сбрасывается.

---

#### `POST /api/game/sync`

Синхронизация баланса: применяет дельту к серверному балансу и возвращает актуальное состояние.

**Request body:**
```json
{ "delta": -120 }
```

`delta` — целое число, может быть отрицательным (покупка, ремонт, откуп пиратам) и положительным (продажа товара).

**Response `200`:**
```json
{ "gold": 80, "game_over": false }
```

`game_over: true` если баланс ушёл ниже нуля — сервер фиксирует 0 и сигнализирует об окончании игры.

**Ошибки:**
- `401` — нет или невалидный токен

---

## Хранение баланса

Баланс игрока хранится в модуле `balance_store.py` как словарь в памяти процесса:

```python
INITIAL_GOLD = 200
_balances: dict[str, int] = {}  # user_id → gold

def start(user_id)         # сбросить до INITIAL_GOLD
def sync(user_id, delta)   # применить дельту, вернуть (gold, game_over)
def get(user_id)           # прочитать без изменений
```

Персистентность намеренно не реализована — игровая сессия живёт в рамках одной вкладки браузера, баланс при закрытии вкладки или рестарте сервера сбрасывается.

---

## Поток: регистрация и получение токена

```
POST /api/auth/register  { username, password }
  │
  ▼
router.register()
  │ body валидируется Pydantic (RegisterRequest)
  ▼
RegisterUseCase.execute(username, password)
  │ users_repo.get_by_username(username) → None (не существует)
  │ password_hasher.hash(password) → hash
  │ users_repo.create(User(...))   → User(id=42, ...)
  │ tokens_service.create_tokens(42)
  │   └─ token_encoder.encode("42") → "eyJ1c2VyX2lkIjogIjQyIn0=.<hmac>"
  ▼
TokensResponse(access_token="...", token_type="bearer")
```

## Поток: sync баланса

```
POST /api/game/sync  { delta: -50 }
Authorization: Bearer eyJ1c2VyX2lkIjogIjQyIn0=.<hmac>
  │
  ▼
get_current_user_id (Depends)
  │ tokens_service.decode_access_token(token) → AccessToken(user_id="42")
  ▼
sync_balance(body, user_id="42")
  │ balance_store.sync("42", -50)
  │   current = _balances["42"]  # например 130
  │   new_gold = 130 - 50 = 80
  │   _balances["42"] = 80
  │   return (80, False)
  ▼
SyncResponse(gold=80, game_over=False)
```
