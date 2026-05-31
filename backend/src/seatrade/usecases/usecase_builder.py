from pydantic import BaseModel, ConfigDict

from seatrade.interfaces import users_repository, goods_repository, password_hasher
from seatrade.services.tokens_service import TokensService

from .auth.usecase_builder import AdminCredentials, AuthUseCaseBuilder, AuthUseCases
from .goods import GoodsUseCases, build_goods_use_cases


class UseCases(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    auth: AuthUseCases
    goods: GoodsUseCases


class UseCaseBuilder:
    def __init__(
        self,
        users_repo: users_repository.UsersRepository,
        goods_repo: goods_repository.GoodsRepository,
        password_hasher: password_hasher.PasswordHasher,
        tokens_service: TokensService,
        admin_credentials: AdminCredentials,
    ) -> None:
        self._users_repo = users_repo
        self._goods_repo = goods_repo
        self._password_hasher = password_hasher
        self._tokens_service = tokens_service
        self._admin_credentials = admin_credentials

    def build_use_cases(self) -> UseCases:
        return UseCases(
            auth=AuthUseCaseBuilder(
                self._users_repo,
                self._password_hasher,
                self._tokens_service,
                self._admin_credentials,
            ).build_use_cases(),
            goods=build_goods_use_cases(self._goods_repo),
        )
