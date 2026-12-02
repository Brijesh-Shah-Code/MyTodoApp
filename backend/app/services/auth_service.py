
from datetime import datetime, timedelta, timezone

from bson import ObjectId
from pymongo.errors import DuplicateKeyError

from app.core.config import settings
from app.core.exceptions import ConflictException, UnauthorizedException
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    hash_refresh_token
)


class AuthService:
    def __init__(self, user_repository, refresh_repository):
        self.user_repository = user_repository
        self.refresh_repository = refresh_repository

    async def register(self, user_data: dict):
        email = user_data["email"].lower().strip()

        existing_user = await self.user_repository.get_by_email(email)

        if existing_user:
            raise ConflictException("Email is already registered")

        user_data = {
            "full_name": user_data["full_name"].strip(),
            "email": email,
            "password_hash": hash_password(user_data.pop("password")),
            "is_active": True
        }

        try:
            user = await self.user_repository.create(user_data)
        except DuplicateKeyError:
            raise ConflictException("Email is already registered")

        return self._public_user(user)

    async def login(self, email: str, password: str):
        user = await self.user_repository.get_by_email(email.lower().strip())

        if not user or not verify_password(
            password,
            user["password_hash"]
        ):
            raise UnauthorizedException("Invalid email or password")

        if not user["is_active"]:
            raise UnauthorizedException("Account is inactive")

        access_token = create_access_token(str(user["_id"]))
        refresh_token = create_refresh_token()

        await self.refresh_repository.create(
            user_id=user["_id"],
            token_hash=hash_refresh_token(refresh_token),
            expires_at=datetime.now(timezone.utc) + timedelta(
                days=settings.REFRESH_TOKEN_EXPIRE_DAYS
            )
        )

        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": self._public_user(user)
        }


    
    async def refresh(self, refresh_token: str):
        old_hash = hash_refresh_token(refresh_token)

        # Consume the old refresh token.
        token_document = await self.refresh_repository.consume(old_hash)

        if not token_document:
            raise UnauthorizedException("Invalid or expired refresh token")

        # Find the associated user.
        user = await self.user_repository.get_by_id(
            token_document["user_id"]
        )

        if not user or not user["is_active"]:
            raise UnauthorizedException("User account is unavailable")

        # Generate a new token pair.
        new_access_token = create_access_token(str(user["_id"]))
        new_refresh_token = create_refresh_token()

        await self.refresh_repository.create(
            user_id=user["_id"],
            token_hash=hash_refresh_token(new_refresh_token),
            expires_at=datetime.now(timezone.utc) + timedelta(
                days=settings.REFRESH_TOKEN_EXPIRE_DAYS
            )
        )

        return {
            "access_token": new_access_token,
            "refresh_token": new_refresh_token,
            "token_type": "bearer",
            "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": self._public_user(user)
        }

    async def logout(self, refresh_token: str):
        token_hash = hash_refresh_token(refresh_token)

        # Revoking an already-used token is harmless.
        await self.refresh_repository.consume(token_hash)

        return True


    @staticmethod
    def _public_user(user: dict):
        return {
            "id": str(user["_id"]),
            "full_name": user["full_name"],
            "email": user["email"],
            "is_active": user["is_active"],
            "created_at": user["created_at"],
            "updated_at": user["updated_at"]
        }
