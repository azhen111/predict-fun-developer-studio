"""Typed application configuration loaded from environment variables."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration for the FastAPI backend.

    All values can be overridden via environment variables or a local
    `.env` file. Only the Predict.fun Testnet API is targeted by default.
    """

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    predict_api_base_url: str = "https://api-testnet.predict.fun/v1"
    predict_api_key: str = ""
    predict_request_timeout_seconds: float = 15.0
    cors_origins: str = "http://localhost:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def has_api_key(self) -> bool:
        return bool(self.predict_api_key.strip())


@lru_cache
def get_settings() -> Settings:
    return Settings()
