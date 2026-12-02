
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.core.config import settings
from app.core.exceptions import AppException
from app.database.connection import Database
from app.routes.auth import router as auth_router
from app.routes.health import router as health_router
from app.routes.todos import router as todos_router

@asynccontextmanager
async def lifespan(app: FastAPI): # It manages application startup and shutdown.

    # Application startup
    await Database.connect()

    yield

    # Application shutdown
    await Database.close()


app = FastAPI(
    title=settings.APP_NAME,
    description="Todo Application REST API",
    version="1.0.0",
    debug=settings.DEBUG,
    lifespan=lifespan
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(health_router)
app.include_router(auth_router)
app.include_router(todos_router)


# Registering API routers
@app.exception_handler(AppException)
async def app_exception_handler(
    request: Request,
    exc: AppException
):

    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "message": exc.message,
            "data": None
        }
    )


@app.get("/")
async def root():

    return {
        "success": True,
        "message": "Welcome to Todo Application API",
        "data": {
            "status": "running"
        }
    }