
from bson import ObjectId

from app.repositories.user_repository import UserRepository
from app.core.exceptions import NotFoundException


class UserService:

    def __init__(self, repository: UserRepository):

        self.repository = repository

    async def get_user_by_email(self, email: str):

        return await self.repository.get_by_email(email)

    async def get_user_by_id(self, user_id: str):

        if not ObjectId.is_valid(user_id):
            raise NotFoundException("User not found")

        user = await self.repository.get_by_id(
            ObjectId(user_id)
        )

        if not user:
            raise NotFoundException("User not found")

        return user
