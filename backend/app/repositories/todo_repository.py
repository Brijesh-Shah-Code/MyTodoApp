
from datetime import datetime, timezone

from bson import ObjectId
from pymongo import ReturnDocument


class TodoRepository:

    def __init__(self, db):

        self.collection = db["todos"]


    async def get_paginated(
        self,
        user_id: ObjectId,
        page: int,
        limit: int
    ):
        skip = (page - 1) * limit

        query = {"user_id": user_id}

        total_items = await self.collection.count_documents(query)

        cursor = (
            self.collection
            .find(query)
            .sort("created_at", -1)
            .skip(skip)
            .limit(limit)
        )

        items = await cursor.to_list(length=limit)

        return items, total_items


    async def create(self, user_id: ObjectId, todo_data: dict):

        now = datetime.now(timezone.utc)

        todo_data.update({
            "user_id": user_id,
            "is_completed": False,
            "created_at": now,
            "updated_at": now
        })

        result = await self.collection.insert_one(todo_data)

        return await self.get_by_id(
            result.inserted_id,
            user_id
        )

    async def get_all(self, user_id: ObjectId):

        cursor = self.collection.find({
            "user_id": user_id
        }).sort("created_at", -1)

        return await cursor.to_list(length=100)

    async def get_by_id(
        self,
        todo_id: ObjectId,
        user_id: ObjectId
    ):

        return await self.collection.find_one({
            "_id": todo_id,
            "user_id": user_id
        })

    async def update(
        self,
        todo_id: ObjectId,
        user_id: ObjectId,
        update_data: dict
    ):

        update_data["updated_at"] = datetime.now(timezone.utc)

        return await self.collection.find_one_and_update(
            {
                "_id": todo_id,
                "user_id": user_id
            },
            {
                "$set": update_data
            },
            return_document=ReturnDocument.AFTER
        )

    async def delete(
        self,
        todo_id: ObjectId,
        user_id: ObjectId
    ):

        result = await self.collection.delete_one({
            "_id": todo_id,
            "user_id": user_id
        })

        return result.deleted_count > 0
