"""Thin async client around the official Predict.fun Testnet REST API.

This is the single place in the backend allowed to talk to Predict.fun.
Every call records latency and rate-limit information so it can be surfaced
on the API Status page.
"""

from __future__ import annotations

import time
from datetime import datetime, timezone
from typing import Any

import httpx

from .config import Settings
from .schemas import ErrorType, RequestLog


class UpstreamError(Exception):
    """Normalized error raised for any failure talking to Predict.fun."""

    def __init__(self, error_type: ErrorType, message: str, status_code: int | None = None):
        super().__init__(message)
        self.error_type = error_type
        self.message = message
        self.status_code = status_code


def _parse_int(value: str | None) -> int | None:
    if value is None:
        return None
    try:
        return int(value)
    except ValueError:
        return None


class PredictClient:
    """Async wrapper around the Predict.fun Testnet API."""

    def __init__(self, settings: Settings):
        self._settings = settings
        self._client = httpx.AsyncClient(
            base_url=settings.predict_api_base_url,
            timeout=settings.predict_request_timeout_seconds,
        )
        self.last_request: RequestLog | None = None

    @property
    def settings(self) -> Settings:
        return self._settings

    async def aclose(self) -> None:
        await self._client.aclose()

    def _headers(self) -> dict[str, str]:
        headers = {"Accept": "application/json"}
        if self._settings.has_api_key:
            headers["x-api-key"] = self._settings.predict_api_key
        return headers

    async def _request(self, method: str, path: str, params: dict[str, Any] | None = None) -> Any:
        clean_params = {k: v for k, v in (params or {}).items() if v is not None}
        started = time.perf_counter()
        timestamp = datetime.now(timezone.utc).isoformat()

        status_code: int | None = None
        rate_limit_limit: int | None = None
        rate_limit_remaining: int | None = None
        rate_limit_reset: int | None = None
        error_message: str | None = None

        try:
            response = await self._client.request(
                method, path, params=clean_params, headers=self._headers()
            )
            status_code = response.status_code
            rate_limit_limit = _parse_int(response.headers.get("ratelimit-limit"))
            rate_limit_remaining = _parse_int(response.headers.get("ratelimit-remaining"))
            rate_limit_reset = _parse_int(response.headers.get("ratelimit-reset"))
        except httpx.TimeoutException as exc:
            error_message = "Request to Predict.fun API timed out."
            self._record(method, path, started, timestamp, status_code, rate_limit_limit,
                          rate_limit_remaining, rate_limit_reset, error_message)
            raise UpstreamError("timeout", error_message) from exc
        except httpx.RequestError as exc:
            error_message = f"Could not reach Predict.fun API: {exc}"
            self._record(method, path, started, timestamp, status_code, rate_limit_limit,
                          rate_limit_remaining, rate_limit_reset, error_message)
            raise UpstreamError("connection_error", error_message) from exc

        if status_code >= 400:
            error_message = self._extract_error_message(response)
            self._record(method, path, started, timestamp, status_code, rate_limit_limit,
                          rate_limit_remaining, rate_limit_reset, error_message)
            raise UpstreamError("upstream_error", error_message, status_code)

        try:
            data = response.json()
        except ValueError as exc:
            error_message = "Predict.fun API returned a non-JSON response."
            self._record(method, path, started, timestamp, status_code, rate_limit_limit,
                          rate_limit_remaining, rate_limit_reset, error_message)
            raise UpstreamError("invalid_json", error_message, status_code) from exc

        self._record(method, path, started, timestamp, status_code, rate_limit_limit,
                      rate_limit_remaining, rate_limit_reset, None)
        return data

    @staticmethod
    def _extract_error_message(response: httpx.Response) -> str:
        try:
            body = response.json()
            if isinstance(body, dict):
                return str(body.get("message") or body.get("error") or response.text[:300])
        except ValueError:
            pass
        return f"Predict.fun API request failed with status {response.status_code}."

    def _record(
        self,
        method: str,
        path: str,
        started: float,
        timestamp: str,
        status_code: int | None,
        rate_limit_limit: int | None,
        rate_limit_remaining: int | None,
        rate_limit_reset: int | None,
        error: str | None,
    ) -> None:
        latency_ms = round((time.perf_counter() - started) * 1000, 1)
        self.last_request = RequestLog(
            method=method,
            path=path,
            statusCode=status_code,
            latencyMs=latency_ms,
            timestamp=timestamp,
            rateLimitLimit=rate_limit_limit,
            rateLimitRemaining=rate_limit_remaining,
            rateLimitReset=rate_limit_reset,
            error=error,
        )

    async def get_markets(
        self,
        limit: int | None = None,
        cursor: str | None = None,
        status: str | None = None,
        market_variant: str | None = None,
        category_slug: str | None = None,
        title: str | None = None,
    ) -> Any:
        return await self._request(
            "GET",
            "/markets",
            params={
                "limit": limit,
                "cursor": cursor,
                "status": status,
                "marketVariant": market_variant,
                "categorySlug": category_slug,
                "title": title,
            },
        )

    async def get_market(self, market_id: str) -> Any:
        return await self._request("GET", f"/markets/{market_id}")

    async def get_orderbook(self, market_id: str) -> Any:
        return await self._request("GET", f"/markets/{market_id}/orderbook")

    async def get_categories(self, limit: int | None = None, cursor: str | None = None) -> Any:
        return await self._request("GET", "/categories", params={"limit": limit, "cursor": cursor})

    async def get_tags(self) -> Any:
        return await self._request("GET", "/tags")
