
import logging

from fastapi import Request
from starlette.exceptions import HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.encoders import jsonable_encoder

from app.core.config import settings

logger = logging.getLogger(__name__)


def cors_headers(request: Request) -> dict[str, str]:
    """
    Build CORS response headers for the given request origin.

    Unhandled exceptions are converted to 500 responses by Starlette's
    ``ServerErrorMiddleware``, which sits *outside* ``CORSMiddleware``. As a
    result those responses never receive CORS headers and the browser surfaces
    them as an opaque "Failed to fetch". Adding the headers here keeps the error
    readable by the frontend while staying consistent with the configured origins.
    """
    origin = request.headers.get("origin")
    if origin and origin in settings.allowed_origins:
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Credentials": "true",
            "Vary": "Origin",
        }
    return {}


async def http_exception_handler(
    request: Request,
    exc: HTTPException
):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": str(exc.detail),
            "data": None
        },
        headers=exc.headers
    )


async def general_exception_handler(
    request: Request,
    exc: Exception
):
    logger.exception("Unexpected server error")

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "Internal Server Error",
            "data": None
        },
        headers=cors_headers(request),
    )

async def validation_exception_handler(
    request: Request,
    exc: RequestValidationError
):
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "message": "Validation Error",
            "data": jsonable_encoder(exc.errors())
        }
    )