
from datetime import datetime
from typing import TypedDict

from bson import ObjectId


class UserDocument(TypedDict): # TypedDict defines the expected structure of a dictionary.

    _id: ObjectId
    full_name: str
    email: str
    password_hash: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
