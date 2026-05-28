from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from .config import PostgresConfig


class SessionProvider:
    def __init__(self, config: PostgresConfig) -> None:
        engine = create_async_engine(config.build_dsn(), echo=False)
        self._factory = async_sessionmaker(engine, expire_on_commit=False)

    def __call__(self) -> AsyncSession:
        return self._factory()
