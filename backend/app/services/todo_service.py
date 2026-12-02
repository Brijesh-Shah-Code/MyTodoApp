import math
from bson import ObjectId

from app.repositories.todo_repository import TodoRepository
from app.core.exceptions import (
    NotFoundException,
    ValidationException
)

class TodoService:

    def __init__(self, repository: TodoRepository):

        self.repository = repository

    @staticmethod
    def validate_id(value: str):

        if not ObjectId.is_valid(value):
            raise NotFoundException("Todo not found")

        return ObjectId(value)

    async def create_todo(self, user_id: str, todo_data: dict):

        owner_id = self.validate_id(user_id)

        todo_data["title"] = todo_data["title"].strip()

        return await self.repository.create(
            owner_id,
            todo_data
        )

    async def get_todos(self, user_id: str):

        owner_id = self.validate_id(user_id)

        return await self.repository.get_all(owner_id)

    async def get_todo(self, todo_id: str, user_id: str):

        todo_object_id = self.validate_id(todo_id)
        owner_id = self.validate_id(user_id)

        todo = await self.repository.get_by_id(
            todo_object_id,
            owner_id
        )

        if not todo:
            raise NotFoundException("Todo not found")

        return todo

    async def update_todo(
        self,
        todo_id: str,
        user_id: str,
        update_data: dict
    ):

        todo_object_id = self.validate_id(todo_id)
        owner_id = self.validate_id(user_id)

        if "title" in update_data:
            update_data["title"] = update_data["title"].strip()

            if not update_data["title"]:
                raise ValidationException("Title cannot be empty")

        todo = await self.repository.update(
            todo_object_id,
            owner_id,
            update_data
        )

        if not todo:
            raise NotFoundException("Todo not found")

        return todo

    async def delete_todo(self, todo_id: str, user_id: str):

        todo_object_id = self.validate_id(todo_id)
        owner_id = self.validate_id(user_id)

        deleted = await self.repository.delete(
            todo_object_id,
            owner_id
        )

        if not deleted:
            raise NotFoundException("Todo not found")

        return True

    async def get_paginated_todos(
            self,
            user_id: str,
            page: int = 1,
            limit: int = 10
    ):
    
        user_object_id = self.validate_id(user_id)

        items, total_items = await self.repository.get_paginated(
            user_id=user_object_id,
            page=page,
            limit=limit
        )

        total_pages = math.ceil(total_items / limit) if total_items else 0

        return {
            "items": items,
            "pagination": {
                "page": page,
                "limit": limit,
                "total_items": total_items,
                "total_pages": total_pages,
                "has_next": page < total_pages,
                "has_previous": page > 1
            }
        }
