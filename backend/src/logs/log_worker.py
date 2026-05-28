import json

from fastapi import UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from utils.database_worker import DatabaseWorkerAsync
from models._out_log import OutLog
from models._error_log import ErrorLog
from templates.responses import TemplateResponsesNamespace

# Инициализируется при первом использовании через init_log_worker()
_database_worker: DatabaseWorkerAsync | None = None


def init_log_worker(engine) -> None:
    global _database_worker
    _database_worker = DatabaseWorkerAsync(engine)


class CustomLogsNamespace:
    @staticmethod
    async def out_log_entry(
        status_code: int,
        app_name: str,
        call_params: dict,
        user_id: int | None = None,
    ) -> None:
        if _database_worker is None:
            return
        await _database_worker.custom_insert(
            cls_to=OutLog,
            data=[{
                "user_id": user_id,
                "app_name": app_name,
                "call_params": call_params,
                "status_code": status_code,
            }],
        )

    @staticmethod
    async def error_log_entry(
        response_body: dict,
        app_name: str,
        call_params: dict,
        user_id: int | None = None,
    ) -> None:
        if _database_worker is None:
            return
        await _database_worker.custom_insert(
            cls_to=ErrorLog,
            data=[{
                "user_id": user_id,
                "app_name": app_name,
                "call_params": call_params,
                "response_body": response_body,
            }],
        )


def custom_core_decorator(func):
    """
    Оборачивает core-функцию:
    - сериализует и санирует входные параметры
    - перехватывает исключения → template_500
    - пишет аудит-лог в out_log (каждый вызов) и error_log (при ошибке)

    Если функция принимает kwarg `user_id: int`, он используется как идентификатор
    вызывающего в логах.
    """
    async def wrapper(*args, **kwargs):
        combined_args: dict = {}
        for key, value in kwargs.items():
            if isinstance(value, BaseModel):
                combined_args[key] = value.model_dump()
            elif isinstance(value, UploadFile):
                combined_args[key] = {
                    "filename": value.filename,
                    "content_type": value.content_type,
                }
            else:
                try:
                    json.dumps(value)
                    combined_args[key] = value
                except (TypeError, ValueError):
                    combined_args[key] = str(value)

        # Не логируем токены
        combined_args.pop("access_token", None)
        combined_args.pop("refresh_token", None)

        user_id: int | None = kwargs.get("user_id", None)

        result: JSONResponse
        try:
            result = await func(*args, **kwargs)
        except Exception as exc:
            result = TemplateResponsesNamespace.template_500(error_text=str(exc))
            await CustomLogsNamespace.error_log_entry(
                response_body=json.loads(result.body.decode("utf-8")),
                app_name=func.__name__,
                call_params=combined_args,
                user_id=user_id,
            )

        await CustomLogsNamespace.out_log_entry(
            status_code=result.status_code,
            app_name=func.__name__,
            call_params=combined_args,
            user_id=user_id,
        )
        return result

    wrapper.__name__ = func.__name__
    wrapper.__wrapped__ = func
    return wrapper
