# This file contains dependency injection functions for FastAPI, allowing us to easily manage and inject our database, repositories, and services into our API endpoints.
# We don't want to manually instantiate repositories and services inside every route.
# Instead, we define these dependencies here and use FastAPI's `Depends` to inject them where needed. This promotes code reusability and maintainability.
from fastapi import Depends

from app.database.connection import Database
from app.repositories.user_repository import UserRepository
from app.repositories.todo_repository import TodoRepository
from app.services.user_service import UserService
from app.services.todo_service import TodoService
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.services.auth_service import AuthService


def get_database():

    return Database.get_database()


def get_user_repository(
    db=Depends(get_database)
):

    return UserRepository(db)


def get_todo_repository(
    db=Depends(get_database)
):

    return TodoRepository(db)


def get_user_service(
    repository=Depends(get_user_repository)
):

    return UserService(repository)


def get_todo_service(
    repository=Depends(get_todo_repository)
):

    return TodoService(repository)


def get_refresh_token_repository(db=Depends(get_database)):
    return RefreshTokenRepository(db)


def get_auth_service(
    user_repository=Depends(get_user_repository),
    refresh_repository=Depends(get_refresh_token_repository)
):
    return AuthService(user_repository, refresh_repository)