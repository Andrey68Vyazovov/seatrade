from sqlalchemy.ext.asyncio import AsyncSession

from .session_provider import SessionProvider


class BaseRepository:
    def __init__(self, session_provider: SessionProvider) -> None:
        self._session_provider = session_provider

    def _get_session(self) -> AsyncSession:
        return self._session_provider()
