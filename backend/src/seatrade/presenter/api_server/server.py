import asyncio
import logging
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from seatrade.services.tokens_service.tokens_service import TokensService
from seatrade.usecases.usecase_builder import UseCases

from .errors_handler import EXCEPTION_HANDLERS
from .routers import auth_router, game_router, admin_router, goods_router, dependencies

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[logging.StreamHandler()],
)


def make_lifespan(engine=None):
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        proc = await asyncio.create_subprocess_exec(
            "alembic", "upgrade", "head",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, stderr = await proc.communicate()
        if proc.returncode != 0:
            logging.error(f"Alembic migration failed: {stderr.decode()}")
            raise RuntimeError(f"Migration error: {stderr.decode()}")
        logging.info(f"Migrations applied. {stdout.decode()}")

        if engine is not None:
            from logs.log_worker import init_log_worker
            init_log_worker(engine)

        yield

    return lifespan


class APIServer:
    _PORT = 9100

    def __init__(
        self,
        usecases: UseCases,
        tokens_service: TokensService,
        engine=None,
    ) -> None:
        dependencies.usecases = usecases
        dependencies.tokens_service = tokens_service
        self._engine = engine

    async def run(self) -> None:
        app = FastAPI(
            title="Seatrade API",
            version="0.1.0",
            exception_handlers=EXCEPTION_HANDLERS,
            docs_url="/api/docs",
            openapi_url="/api/openapi.json",
            lifespan=make_lifespan(self._engine),
            swagger_ui_parameters={"syntaxHighlight": {"theme": "monokai"}},
        )

        app.include_router(auth_router)
        app.include_router(game_router)
        app.include_router(admin_router)
        app.include_router(goods_router)

        app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

        config = uvicorn.Config(app, host="0.0.0.0", port=self._PORT)
        server = uvicorn.Server(config)
        await server.serve()
