"""FastAPI application entry point for the Predict.fun Developer Studio backend."""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import get_settings
from .predict_client import PredictClient, UpstreamError
from .routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    app.state.predict_client = PredictClient(settings)
    try:
        yield
    finally:
        await app.state.predict_client.aclose()


app = FastAPI(
    title="Predict.fun Developer Studio API",
    description=(
        "Independent developer tool. Not affiliated with, endorsed by, or "
        "maintained by Predict.fun. Proxies the official Predict.fun Testnet "
        "API for demo purposes."
    ),
    version="0.1.0",
    lifespan=lifespan,
)

settings = get_settings()
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


@app.exception_handler(UpstreamError)
async def upstream_error_handler(request: Request, exc: UpstreamError) -> JSONResponse:
    http_status = exc.status_code or (504 if exc.error_type in ("timeout", "connection_error") else 502)
    return JSONResponse(
        status_code=http_status,
        content={
            "success": False,
            "error": {
                "type": exc.error_type,
                "message": exc.message,
                "statusCode": exc.status_code,
            },
        },
    )


app.include_router(router)
