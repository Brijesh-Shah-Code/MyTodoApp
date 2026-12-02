
from datetime import datetime, timezone

from bson import ObjectId
from pymongo import ReturnDocument

class UserRepository:

    def __init__(self, db):

        self.collection = db["users"]

    async def create(self, user_data: dict):

        now = datetime.now(timezone.utc)

        user_data["created_at"] = now
        user_data["updated_at"] = now

        result = await self.collection.insert_one(user_data)

        return await self.get_by_id(result.inserted_id)

    async def get_by_id(self, user_id: ObjectId):

        return await self.collection.find_one({
            "_id": user_id
        })

    async def get_by_email(self, email: str):

        return await self.collection.find_one({
            "email": email.lower()
        })

    async def update(self, user_id: ObjectId, update_data: dict):

        update_data["updated_at"] = datetime.now(timezone.utc)

        return await self.collection.find_one_and_update(
            {"_id": user_id},
            {"$set": update_data},
            return_document=ReturnDocument.AFTER # This returns the updated user document rather than the previous version.
        )
