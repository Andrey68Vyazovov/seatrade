from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from uvicorn import Config, Server

from seatrade.services.tokens_service import TokensService
from seatrade.usecases.usecase_builder import UseCases

from .errors_handler import EXCEPTION_HANDLERS
from .routers import auth_router, dependencies


class APIServer:
    _PORT = 9100

    def __init__(self, usecases: UseCases, tokens_service: TokensService) -> None:
        dependencies.usecases = usecases
        dependencies.tokens_service = tokens_service

    async def run(self) -> None:
        app = FastAPI(
            exception_handlers=EXCEPTION_HANDLERS,
            docs_url="/api/docs",
            openapi_url="/api/openapi.json",
        )

        app.include_router(auth_router)

        app.add_middleware(
            CORSMiddleware,
            allow_origins=["*"],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

        config = Config(app, host="0.0.0.0", port=self._PORT)
        server = Server(config)
        await server.serve()
