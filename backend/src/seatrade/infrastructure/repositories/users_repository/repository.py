from sqlalchemy import select

from seatrade.domain.users.entities import User
from seatrade.interfaces.users_repository import UsersRepository
from ..base import BaseRepository
from .models import UserModel


class PostgresUsersRepository(BaseRepository, UsersRepository):
    async def get_by_id(self, user_id: int) -> User | None:
        async with self._get_session() as session:
            result = await session.execute(select(UserModel).where(UserModel.id == user_id))
            row = result.scalar_one_or_none()
            return self._to_domain(row) if row else None

    async def get_by_username(self, username: str) -> User | None:
        async with self._get_session() as session:
            result = await session.execute(select(UserModel).where(UserModel.username == username))
            row = result.scalar_one_or_none()
            return self._to_domain(row) if row else None

    async def create(self, user: User) -> User:
        async with self._get_session() as session:
            row = UserModel(
                username=user.username,
                password_hash=user.password_hash,
                email=user.email,
                is_active=user.is_active,
                created_at=user.created_at,
            )
            session.add(row)
            await session.commit()
            await session.refresh(row)
            return self._to_domain(row)

    async def update(self, user: User) -> User:
        async with self._get_session() as session:
            result = await session.execute(select(UserModel).where(UserModel.id == user.id))
            row = result.scalar_one()
            row.username = user.username
            row.password_hash = user.password_hash
            row.email = user.email
            row.is_active = user.is_active
            await session.commit()
            await session.refresh(row)
            return self._to_domain(row)

    async def delete(self, user_id: int) -> None:
        async with self._get_session() as session:
            result = await session.execute(select(UserModel).where(UserModel.id == user_id))
            row = result.scalar_one()
            await session.delete(row)
            await session.commit()

    @staticmethod
    def _to_domain(row: UserModel) -> User:
        return User(
            id=row.id,
            username=row.username,
            password_hash=row.password_hash,
            email=row.email,
            is_active=row.is_active,
            created_at=row.created_at,
        )
