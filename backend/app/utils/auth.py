
import jwt

from bson import ObjectId
from fastapi import Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jwt.exceptions import InvalidTokenError

from app.core.config import settings
from app.core.exceptions import UnauthorizedException
from app.database.dependencies import get_user_repository


bearer_scheme = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(
        bearer_scheme
    ),
    user_repository=Depends(get_user_repository)
):
    if credentials is None:
        raise UnauthorizedException("Authentication required")

    try:
        payload = jwt.decode(
            credentials.credentials,
            settings.JWT_SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM]
        )

        user_id = payload.get("sub")

        if payload.get("type") != "access":
            raise UnauthorizedException("Invalid access token")

        if not user_id or not ObjectId.is_valid(user_id):
            raise UnauthorizedException("Invalid access token")

    except InvalidTokenError:
        raise UnauthorizedException("Invalid or expired access token")

    user = await user_repository.get_by_id(ObjectId(user_id))

    if not user or not user["is_active"]:
        raise UnauthorizedException("User account is unavailable")

    return user
