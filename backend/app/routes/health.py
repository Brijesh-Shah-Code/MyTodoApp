from fastapi import APIRouter, HTTPException

from app.database.connection import Database


router = APIRouter(
    prefix="/api",
    tags=["Health"]
)


@router.get("/health")
async def health_check():

    try:

        await Database.client.admin.command("ping")

        return {
            "status": "healthy",
            "database": "connected",
            "message": "Todo API is running successfully"
        }

    except Exception:

        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable"
        )
