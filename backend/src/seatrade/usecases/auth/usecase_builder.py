from dataclasses import dataclass
from typing import Literal

from seatrade.domain.users.entities import User
from seatrade.interfaces.users_repository import UsersRepository
from seatrade.interfaces.password_hasher import PasswordHasher
from seatrade.services.tokens_service import TokensService
from seatrade.domain.auth_tokens.entities import Tokens


@dataclass
class AdminCredentials:
    username: str
    password_hash: str


@dataclass
class LoginResult:
    tokens: Tokens
    role: Literal['user', 'admin']


@dataclass
class AuthUseCases:
    register: "RegisterUseCase"
    login: "LoginUseCase"


class RegisterUseCase:
    def __init__(
        self,
        users_repo: UsersRepository,
        password_hasher: PasswordHasher,
        tokens_service: TokensService,
        admin_credentials: AdminCredentials,
    ) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service
        self._admin_credentials = admin_credentials

    async def execute(self, username: str, password: str) -> LoginResult:
        # Prevent squatting the admin username
        if username == self._admin_credentials.username:
            raise ValueError("User already exists")

        existing = await self._users_repo.get_by_username(username)
        if existing:
            raise ValueError("User already exists")

        user = User(
            username=username,
            password_hash=self._password_hasher.hash(password),
        )
        created = await self._users_repo.create(user)
        return LoginResult(tokens=self._tokens_service.create_tokens(created.id), role='user')


class LoginUseCase:
    def __init__(
        self,
        users_repo: UsersRepository,
        password_hasher: PasswordHasher,
        tokens_service: TokensService,
        admin_credentials: AdminCredentials,
    ) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service
        self._admin_credentials = admin_credentials

    async def execute(self, username: str, password: str) -> LoginResult:
        if username == self._admin_credentials.username:
            if not self._password_hasher.verify(password, self._admin_credentials.password_hash):
                raise ValueError("Invalid credentials")
            return LoginResult(tokens=self._tokens_service.create_admin_token(), role="admin")

        user = await self._users_repo.get_by_username(username)
        if not user:
            raise ValueError("Invalid credentials")
        if not self._password_hasher.verify(password, user.password_hash):
            raise ValueError("Invalid credentials")

        return LoginResult(tokens=self._tokens_service.create_tokens(user.id), role="user")


class AuthUseCaseBuilder:
    def __init__(
        self,
        users_repo: UsersRepository,
        password_hasher: PasswordHasher,
        tokens_service: TokensService,
        admin_credentials: AdminCredentials,
    ) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service
        self._admin_credentials = admin_credentials

    def build_use_cases(self) -> AuthUseCases:
        return AuthUseCases(
            register=RegisterUseCase(
                self._users_repo, self._password_hasher, self._tokens_service, self._admin_credentials
            ),
            login=LoginUseCase(
                self._users_repo, self._password_hasher, self._tokens_service, self._admin_credentials
            ),
        )
