import asyncio
import os
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config

from alembic import context

config = context.config
if config.config_file_name is not None:
    fileConfig(config.config_file_name)


def get_url() -> str:
    host = os.environ.get("POSTGRES_CONFIG__HOST", "localhost")
    port = os.environ.get("POSTGRES_CONFIG__PORT", "5432")
    user = os.environ.get("POSTGRES_CONFIG__USER", "seatrade")
    password = os.environ.get("POSTGRES_CONFIG__PASSWORD", "seatrade")
    db = os.environ.get("POSTGRES_CONFIG__DATABASE_NAME", "seatrade")
    return f"postgresql+asyncpg://{user}:{password}@{host}:{port}/{db}"


# Import Base and all ORM models so autogenerate can detect them
from models._base_class import Base
from models._out_log import OutLog      # noqa: F401
from models._error_log import ErrorLog  # noqa: F401
from seatrade.infrastructure.repositories.users_repository.models import UserModel  # noqa: F401

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(
        url=get_url(),
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    cfg = config.get_section(config.config_ini_section, {})
    cfg["sqlalchemy.url"] = get_url()

    connectable = async_engine_from_config(
        cfg,
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
