
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field

# Registration input
class UserCreate(BaseModel):

    full_name: str = Field(
        min_length=2,
        max_length=100
    )

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )

# 	Login input
class UserLogin(BaseModel):

    email: EmailStr

    password: str = Field(
        min_length=8,
        max_length=128
    )

# User response model for returning user information
class UserResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: str
    full_name: str
    email: EmailStr
    is_active: bool
    created_at: datetime
    updated_at: datetime



class UserRegisterResponse(BaseModel):
    user: UserResponse


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserResponse