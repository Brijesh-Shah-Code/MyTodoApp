
from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict, model_validator
from pydantic import field_validator



class TodoCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Title cannot be empty")

        return value


class TodoUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=1000)
    is_completed: bool | None = None

    @model_validator(mode="after")
    def validate_update(self):
        if not self.model_fields_set:
            raise ValueError("At least one field must be provided")

        if "title" in self.model_fields_set:
            if self.title is None or not self.title.strip():
                raise ValueError("Title cannot be empty")

            self.title = self.title.strip()

        if "is_completed" in self.model_fields_set:
            if self.is_completed is None:
                raise ValueError("is_completed cannot be null")

        return self


class TodoResponse(BaseModel):

    model_config = ConfigDict(
        from_attributes=True
    )

    id: str
    title: str
    description: str | None
    is_completed: bool
    created_at: datetime
    updated_at: datetime



class PaginationMeta(BaseModel):
    page: int
    limit: int
    total_items: int
    total_pages: int
    has_next: bool
    has_previous: bool


class TodoListResponse(BaseModel):
    items: list[TodoResponse]
    pagination: PaginationMeta