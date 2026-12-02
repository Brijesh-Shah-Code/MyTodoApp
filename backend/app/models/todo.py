
from datetime import datetime
from typing import TypedDict

from bson import ObjectId


class TodoDocument(TypedDict):

    _id: ObjectId
    user_id: ObjectId  # It connects each Todo to its owner
    title: str
    description: str | None
    is_completed: bool
    created_at: datetime
    updated_at: datetime
