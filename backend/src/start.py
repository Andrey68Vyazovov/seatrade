import asyncio

from sqlalchemy.ext.asyncio import create_async_engine

from seatrade.infrastructure.repositories import PostgresConfig, PostgresUsersRepository, PostgresGoodsRepository, SessionProvider
from seatrade.infrastructure.password_hasher import Argon2PasswordHasher
from seatrade.infrastructure.token_encoder import HMACTokenEncoder, TokenEncoderConfig
from seatrade.presenter import APIServer
from seatrade.services.tokens_service import TokensService, TokensServiceConfig
from seatrade.usecases.usecase_builder import UseCaseBuilder
from seatrade.usecases.auth.usecase_builder import AdminCredentials
from utils.config import Config


async def main() -> None:
    config = Config()  # type: ignore[call-arg]

    db_config = PostgresConfig(**config.postgres_config.model_dump())
    session_provider = SessionProvider(db_config)

    # async engine передаётся в APIServer для инициализации DatabaseWorkerAsync (логи)
    engine = create_async_engine(db_config.build_dsn(), echo=False)

    users_repo = PostgresUsersRepository(session_provider)
    goods_repo = PostgresGoodsRepository(session_provider)

    password_hasher = Argon2PasswordHasher()
    token_encoder_config = TokenEncoderConfig(secret=config.tokens_config.secret)
    token_encoder = HMACTokenEncoder(token_encoder_config)

    tokens_service_config = TokensServiceConfig(
        access_token_ttl=config.tokens_config.access_token_ttl_seconds,
        refresh_token_ttl=config.tokens_config.refresh_token_ttl_seconds,
    )
    tokens_service = TokensService(token_encoder, tokens_service_config)

    admin_credentials = AdminCredentials(
        username=config.admin_config.username,
        password_hash=config.admin_config.password_hash,
    )

    usecases = UseCaseBuilder(
        users_repo=users_repo,
        goods_repo=goods_repo,
        password_hasher=password_hasher,
        tokens_service=tokens_service,
        admin_credentials=admin_credentials,
    ).build_use_cases()

    server = APIServer(usecases=usecases, tokens_service=tokens_service, engine=engine)
    await server.run()


if __name__ == "__main__":
    asyncio.run(main())
