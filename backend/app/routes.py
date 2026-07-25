"""HTTP routes exposed by the local backend.

Every route is a thin wrapper around :class:`PredictClient`. No business
logic, database, or authentication lives here by design.
"""

from __future__ import annotations

import re

from fastapi import APIRouter, HTTPException, Query, Request

from .predict_client import PredictClient
from .schemas import HealthResponse, StatusData, StatusResponse

router = APIRouter(prefix="/api")

_MARKET_ID_RE = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


def _validate_market_id(market_id: str) -> str:
    if not _MARKET_ID_RE.match(market_id):
        raise HTTPException(status_code=400, detail="Invalid market id.")
    return market_id


def _client(request: Request) -> PredictClient:
    return request.app.state.predict_client


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    return HealthResponse()


@router.get("/markets")
async def list_markets(
    request: Request,
    limit: int = Query(default=20, ge=1, le=100),
    cursor: str | None = Query(default=None),
    status: str | None = Query(default=None),
    marketVariant: str | None = Query(default=None),
    categorySlug: str | None = Query(default=None),
    title: str | None = Query(default=None),
):
    data = await _client(request).get_markets(
        limit=limit,
        cursor=cursor,
        status=status,
        market_variant=marketVariant,
        category_slug=categorySlug,
        title=title,
    )
    return data


@router.get("/markets/{market_id}")
async def get_market(request: Request, market_id: str):
    market_id = _validate_market_id(market_id)
    data = await _client(request).get_market(market_id)
    return data


@router.get("/markets/{market_id}/orderbook")
async def get_orderbook(request: Request, market_id: str):
    market_id = _validate_market_id(market_id)
    data = await _client(request).get_orderbook(market_id)
    return data


@router.get("/categories")
async def list_categories(
    request: Request,
    limit: int = Query(default=20, ge=1, le=100),
    cursor: str | None = Query(default=None),
):
    data = await _client(request).get_categories(limit=limit, cursor=cursor)
    return data


@router.get("/tags")
async def list_tags(request: Request):
    data = await _client(request).get_tags()
    return data


@router.get("/status", response_model=StatusResponse)
async def get_status(request: Request) -> StatusResponse:
    client = _client(request)
    settings = client.settings
    return StatusResponse(
        data=StatusData(
            predictApiBaseUrl=settings.predict_api_base_url,
            apiKeyConfigured=settings.has_api_key,
            lastRequest=client.last_request,
        )
    )


@router.post("/status/check")
async def run_connectivity_check(request: Request):
    """Runs a minimal market-list request purely to refresh status data."""

    client = _client(request)
    data = await client.get_markets(limit=1)
    return {
        "success": True,
        "data": {
            "ok": True,
            "sampleMarketCount": len(data.get("data", [])) if isinstance(data, dict) else 0,
        },
    }
