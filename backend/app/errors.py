"""Domain errors and the handlers that turn them into consistent JSON responses.

Every error body has a human-readable ``detail`` string. Validation errors also
carry an ``errors`` list with the offending field names.
"""
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class AppError(Exception):
    status_code = 400

    def __init__(self, detail: str, headers: dict[str, str] | None = None):
        super().__init__(detail)
        self.detail = detail
        self.headers = headers


class UnauthorizedError(AppError):
    status_code = 401

    def __init__(self, detail: str = "Authentication required."):
        super().__init__(detail, headers={"WWW-Authenticate": "Bearer"})


class ForbiddenError(AppError):
    status_code = 403


class NotFoundError(AppError):
    status_code = 404


class ConflictError(AppError):
    """The request is valid but clashes with the current state (e.g. sold out)."""

    status_code = 409


class UnprocessableError(AppError):
    status_code = 422


def _friendly_message(error: dict) -> tuple[str | None, str]:
    loc = [str(part) for part in error["loc"] if part not in ("body", "query", "path")]
    field = ".".join(loc) or None
    message = error["msg"]
    if error["type"] == "value_error":
        # Our own validators already write complete, user-facing sentences.
        return field, message.removeprefix("Value error, ")
    message = message[0].upper() + message[1:] if message else message
    return field, f"{field}: {message}" if field else message


def register_exception_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def handle_app_error(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail}, headers=exc.headers)

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = []
        for error in exc.errors():
            field, message = _friendly_message(error)
            errors.append({"field": field, "message": message})
        detail = " ".join(e["message"] for e in errors) or "Invalid request."
        return JSONResponse(status_code=422, content={"detail": detail, "errors": errors})
