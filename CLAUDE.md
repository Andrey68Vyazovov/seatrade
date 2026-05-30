# Seatrade

Морская торговая игра. Браузерный фронт + Python-бэк + PostgreSQL.

## Документация

Эти файлы — основной источник правды о проекте. Когда нужны детали — читай их, а не догадывайся из кода:

- **[CONTEXT.md](./CONTEXT.md)** — текущий фокус, договорённости со мной, стиль работы, что не трогать
- **[frontend/ARCHITECTURE.md](./frontend/ARCHITECTURE.md)** — слои `library`/`adapter`/`application`, шина событий, HTTP, оптимистичные обновления
- **[frontend/BACKLOG.md](./frontend/BACKLOG.md)** — оценка фронта, технический долг, roadmap задач
- **[backend/ARCHITECTURE.md](./backend/ARCHITECTURE.md)** — слои domain/usecases/infrastructure, реализованные эндпоинты, авторизация

## Quickstart

```bash
yarn front          # фронт в mock-режиме (без бэка), localhost:3000
yarn up             # вся сеть docker — фронт + бэк + postgres
yarn down           # остановить
yarn logs:back      # логи бэка
yarn build          # сборка фронта + проверка синтаксиса бэка
```

Подробнее в `package.json` корня репо.

## Стек

- **Frontend:** React 19 + TypeScript 5.8 + Vite + MobX + react-query + axios
- **Backend:** Python + FastAPI + SQLAlchemy (asyncpg) + Alembic + Argon2 + HMAC token
- **БД:** PostgreSQL 16 (порт `5433` снаружи docker, чтобы не конфликтовать с локальной PG)

## Правила работы

1. **Без бессмысленных комментариев в коде.** Комментарий уместен только если объясняет *почему*, а не *что*.
2. **Все игровые константы — в `frontend/src/adapter/seatrade/game/config/`.** Магические числа в логике запрещены.
3. **Const-object pattern вместо TS enum** (`erasableSyntaxOnly` запрещает native enum). См. `PHASE`, `PIRATE_MODE`, `TOAST_KIND` в `adapter/types/types.ts`.
4. **Не трогать `library/models/*`** (кроме `mitt.ts`) — мёртвый код из шаблона, помечен в BACKLOG.md под удаление, но не сейчас.
5. **При архитектурных изменениях** — обновлять `ARCHITECTURE.md` и/или `BACKLOG.md`.
6. **Перед крупным рефакторингом** — сначала обсудить план, потом делать.
