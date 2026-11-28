"""Settings from environment variables (and .env locally). Never hard-code secrets."""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env", "../../.env"), extra="ignore")

    environment: Literal["local", "test", "production"] = "local"
    log_level: str = "INFO"
    # Neon connection string as Neon gives it (postgresql://...?sslmode=require).
    database_url: str
    # Set only when the product uses Neon Auth (login); see core/auth.py.
    neon_auth_base_url: str | None = None


@lru_cache
def get_settings() -> Settings:
    return Settings()  # values come from the environment
