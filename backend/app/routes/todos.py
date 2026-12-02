
from fastapi import APIRouter, Depends, status, Query

from app.database.dependencies import get_todo_service
from app.services.todo_service import TodoService
from app.utils.auth import get_current_user
from app.schemas.todo import TodoCreate, TodoUpdate, TodoResponse
from app.schemas.common import APIResponse
from app.schemas.todo import TodoListResponse


router = APIRouter(prefix="/api/todos", tags=["Todos"])


def serialize_todo(todo: dict):
    return {
        "id": str(todo["_id"]),
        "title": todo["title"],
        "description": todo.get("description"),
        "is_completed": todo["is_completed"],
        "created_at": todo["created_at"],
        "updated_at": todo["updated_at"]
    }


@router.post(
    "",
    response_model=APIResponse[TodoResponse],
    status_code=status.HTTP_201_CREATED
)
async def create_todo(
    todo_data: TodoCreate,
    current_user=Depends(get_current_user),
    service: TodoService = Depends(get_todo_service)
):
    todo = await service.create_todo(
        str(current_user["_id"]),
        todo_data.model_dump()
    )

    return {
        "success": True,
        "message": "Todo created successfully",
        "data": serialize_todo(todo)
    }


# @router.get(
#     "",
#     response_model=APIResponse[list[TodoResponse]]
# )
# async def get_todos(
#     current_user=Depends(get_current_user),
#     service: TodoService = Depends(get_todo_service)
# ):
#     # todos = await service.get_todos(str(current_user["_id"]))

#     return {
#         "success": True,
#         "message": "Todos retrieved successfully",
#         "data": [serialize_todo(todo) for todo in todos]
#     }


@router.get("", response_model=APIResponse[TodoListResponse])
async def get_todos(
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=10, ge=1, le=100),
    current_user=Depends(get_current_user),
    todo_service=Depends(get_todo_service)
):
    result = await todo_service.get_paginated_todos(
        user_id=str(current_user["_id"]),
        page=page,
        limit=limit
    )

    result["items"] = [
        serialize_todo(todo)
        for todo in result["items"]
    ]

    return {
        "success": True,
        "message": "Todos retrieved successfully",
        "data": result
    }



@router.get(
    "/{todo_id}",
    response_model=APIResponse[TodoResponse]
)
async def get_todo(
    todo_id: str,
    current_user=Depends(get_current_user),
    service: TodoService = Depends(get_todo_service)
):
    todo = await service.get_todo(
        todo_id,
        str(current_user["_id"])
    )

    return {
        "success": True,
        "message": "Todo retrieved successfully",
        "data": serialize_todo(todo)
    }


@router.patch(
    "/{todo_id}",
    response_model=APIResponse[TodoResponse]
)
async def update_todo(
    todo_id: str,
    todo_data: TodoUpdate,
    current_user=Depends(get_current_user),
    service: TodoService = Depends(get_todo_service)
):
    update_data = todo_data.model_dump(exclude_unset=True)

    todo = await service.update_todo(
        todo_id,
        str(current_user["_id"]),
        update_data
    )

    return {
        "success": True,
        "message": "Todo updated successfully",
        "data": serialize_todo(todo)
    }


@router.delete("/{todo_id}")
async def delete_todo(
    todo_id: str,
    current_user=Depends(get_current_user),
    service: TodoService = Depends(get_todo_service)
):
    await service.delete_todo(
        todo_id,
        str(current_user["_id"])
    )

    return {
        "success": True,
        "message": "Todo deleted successfully",
        "data": None
    }
