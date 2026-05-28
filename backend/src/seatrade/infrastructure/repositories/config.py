from pydantic import BaseModel, StrictStr


class PostgresConfig(BaseModel):
    host: StrictStr
    port: int
    user: StrictStr
    password: StrictStr
    database_name: StrictStr

    def build_dsn(self) -> str:
        from sqlalchemy import URL

        return URL.create(
            drivername="postgresql+asyncpg",
            username=self.user,
            password=self.password,
            host=self.host,
            port=self.port,
            database=self.database_name,
        ).render_as_string(hide_password=False)
