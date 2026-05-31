from pydantic import BaseModel, StrictStr
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL


class PostgresConfig(BaseModel):
    host: StrictStr
    port: int
    user: StrictStr
    password: StrictStr
    database_name: StrictStr

    def build_dsn(self) -> str:
        return URL.create(
            drivername="postgresql+asyncpg",
            username=self.user,
            password=self.password,
            host=self.host,
            port=self.port,
            database=self.database_name,
        ).render_as_string(hide_password=False)


class TokensConfig(BaseModel):
    secret: StrictStr
    access_token_ttl_seconds: int
    refresh_token_ttl_seconds: int


class AdminConfig(BaseModel):
    username: StrictStr
    password_hash: StrictStr


class Config(BaseSettings):
    model_config = SettingsConfigDict(env_nested_delimiter="__")

    postgres_config: PostgresConfig
    tokens_config: TokensConfig
    admin_config: AdminConfig
