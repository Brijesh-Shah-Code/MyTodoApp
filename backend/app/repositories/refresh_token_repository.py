
from datetime import datetime, timezone

from bson import ObjectId
from pymongo import ReturnDocument


class RefreshTokenRepository:
    def __init__(self, db):
        self.collection = db["refresh_tokens"]

    async def create(
        self,
        user_id: ObjectId,
        token_hash: str,
        expires_at: datetime
    ):
        document = {
            "user_id": user_id,
            "token_hash": token_hash,
            "expires_at": expires_at,
            "created_at": datetime.now(timezone.utc)
        }

        await self.collection.insert_one(document)

    async def consume(self, token_hash: str):
        # Atomically find and delete a valid token.
        # This prevents the same refresh token being reused.
        return await self.collection.find_one_and_delete({
            "token_hash": token_hash,
            "expires_at": {"$gt": datetime.now(timezone.utc)}
        })
