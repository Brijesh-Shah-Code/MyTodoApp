from pydantic_settings import BaseSettings, SettingsConfigDict

# BaseSettings reads configuration from environment variables.
class Settings(BaseSettings): # Settings provides centralized application settings.

    APP_NAME: str = "Todo Application"
    APP_ENV: str = "development"
    DEBUG: bool = True

    MONGODB_URL: str
    DATABASE_NAME: str = "todo_app"

    FRONTEND_URL: str = "http://localhost:3000"

    JWT_SECRET_KEY: str
    JWT_ALGORITHM: str = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    model_config = SettingsConfigDict(
        env_file=".env",  # .env stores local configuration.
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore"
    )


settings = Settings() # settings is the shared configuration object.
