"""
Centralized configuration loaded from environment variables / .env file.
Every external integration is OPTIONAL: if a key is missing, the relevant
service silently degrades to mock/public data so the project always runs.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # LLM providers (all free tier)
    GROQ_API_KEY: str = ""
    GEMINI_API_KEY: str = ""
    LLM_PROVIDER: str = "rule_based"  # groq | gemini | rule_based

    # Data providers
    OPENWEATHER_API_KEY: str = ""
    AQICN_API_KEY: str = ""

    # App
    DATABASE_URL: str = "sqlite:///./ecosentinel.db"
    SECRET_KEY: str = "dev-secret"
    ENVIRONMENT: str = "development"
    POLL_INTERVAL_MINUTES: int = 15
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()
