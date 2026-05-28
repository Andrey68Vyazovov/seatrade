import uuid
from dataclasses import dataclass

from seatrade.domain.users.entities import User
from seatrade.interfaces.users_repository import UsersRepository
from seatrade.interfaces.password_hasher import PasswordHasher
from seatrade.services.tokens_service import TokensService


@dataclass
class AuthUseCases:
    register: "RegisterUseCase"
    login: "LoginUseCase"


class RegisterUseCase:
    def __init__(self, users_repo: UsersRepository, password_hasher: PasswordHasher, tokens_service: TokensService) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service

    async def execute(self, username: str, password: str):
        existing = await self._users_repo.get_by_username(username)
        if existing:
            raise ValueError("User already exists")

        user = User(
            id=uuid.uuid4(),
            username=username,
            password_hash=self._password_hasher.hash(password),
        )
        await self._users_repo.create(user)
        return self._tokens_service.create_tokens(user.id)


class LoginUseCase:
    def __init__(self, users_repo: UsersRepository, password_hasher: PasswordHasher, tokens_service: TokensService) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service

    async def execute(self, username: str, password: str):
        user = await self._users_repo.get_by_username(username)
        if not user:
            raise ValueError("Invalid credentials")

        if not self._password_hasher.verify(password, user.password_hash):
            raise ValueError("Invalid credentials")

        return self._tokens_service.create_tokens(user.id)


class AuthUseCaseBuilder:
    def __init__(self, users_repo: UsersRepository, password_hasher: PasswordHasher, tokens_service: TokensService) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service

    def build_use_cases(self) -> AuthUseCases:
        return AuthUseCases(
            register=RegisterUseCase(self._users_repo, self._password_hasher, self._tokens_service),
            login=LoginUseCase(self._users_repo, self._password_hasher, self._tokens_service),
        )
