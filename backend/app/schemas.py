"""Pydantic models owned by this backend.

Data coming back from the upstream Predict.fun API is intentionally left as
loosely-typed JSON (dict / list) rather than being forced into strict models.
The upstream API is Beta and its shape can change; the frontend is
responsible for rendering available fields defensively and always has access
to the raw JSON payload.
"""

from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field

ErrorType = Literal[
    "timeout",
    "connection_error",
    "invalid_json",
    "upstream_error",
    "not_found",
    "validation_error",
]


class ErrorDetail(BaseModel):
    type: ErrorType
    message: str
    statusCode: int | None = None


class ErrorResponse(BaseModel):
    success: Literal[False] = False
    error: ErrorDetail


class DataResponse(BaseModel):
    """Generic success envelope wrapping raw upstream JSON."""

    success: Literal[True] = True
    data: Any = None
    cursor: str | None = None


class HealthResponse(BaseModel):
    success: Literal[True] = True
    status: Literal["ok"] = "ok"
    environment: Literal["testnet"] = "testnet"


class RequestLog(BaseModel):
    """A snapshot of the most recent request made to the upstream API."""

    method: str
    path: str
    statusCode: int | None = None
    latencyMs: float
    timestamp: str
    rateLimitLimit: int | None = None
    rateLimitRemaining: int | None = None
    rateLimitReset: int | None = None
    error: str | None = None


class StatusResponse(BaseModel):
    success: Literal[True] = True
    data: "StatusData"


class StatusData(BaseModel):
    environment: Literal["testnet"] = "testnet"
    backendHealthy: bool = True
    predictApiBaseUrl: str
    apiKeyConfigured: bool
    lastRequest: RequestLog | None = None


StatusResponse.model_rebuild()
