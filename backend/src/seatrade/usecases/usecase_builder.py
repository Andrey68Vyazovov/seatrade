from pydantic import BaseModel, ConfigDict

from seatrade.interfaces import users_repository, password_hasher
from seatrade.services.tokens_service import TokensService

from .auth.usecase_builder import AuthUseCaseBuilder, AuthUseCases


class UseCases(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    auth: AuthUseCases


class UseCaseBuilder:
    def __init__(
        self,
        users_repo: users_repository.UsersRepository,
        password_hasher: password_hasher.PasswordHasher,
        tokens_service: TokensService,
    ) -> None:
        self._users_repo = users_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service

    def build_use_cases(self) -> UseCases:
        return UseCases(
            auth=AuthUseCaseBuilder(
                self._users_repo,
                self._password_hasher,
                self._tokens_service,
            ).build_use_cases(),
        )
