# Here I, use a shared database client rather than creating a new MongoDB connection for every API request.

from pymongo import AsyncMongoClient

from app.core.config import settings


class Database:

    client: AsyncMongoClient | None = None
    db = None

    @classmethod
    async def connect(cls):

        cls.client = AsyncMongoClient(
            settings.MONGODB_URL,
            serverSelectionTimeoutMS=5000
        )

        await cls.client.admin.command("ping")

        cls.db = cls.client[settings.DATABASE_NAME]

        # Create database indexes
        await cls.db["users"].create_index(
            "email",
            unique=True
        )

        await cls.db["todos"].create_index([
            ("user_id", 1),
            ("created_at", -1)
        ])


        await cls.db["refresh_tokens"].create_index(
            "token_hash",
            unique=True
        )

        await cls.db["refresh_tokens"].create_index(
            "expires_at",
            expireAfterSeconds=0
        )

        print("MongoDB connected successfully...")
        print("Database indexes created successfully!")

    @classmethod
    async def close(cls):

        if cls.client is not None:

            await cls.client.close()

            cls.client = None
            cls.db = None

            print("MongoDB connection closed...")

    @classmethod
    def get_database(cls):

        if cls.db is None:
            raise RuntimeError("Database is not connected.")

        return cls.db
