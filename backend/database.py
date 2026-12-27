import os
from pathlib import Path
from datetime import datetime, timezone
from dotenv import load_dotenv
from pymongo import MongoClient, ReturnDocument

load_dotenv(Path(__file__).resolve().parent / ".env")

uri = os.getenv("MONGO_URI")

if not uri:
    raise RuntimeError("MONGO_URI is not configured")

client = MongoClient(
    uri,
    serverSelectionTimeoutMS=15000
)

db = client[os.getenv("MONGO_DB", "agrivision")]

def initialize_database():
    client.admin.command("ping")

    db.users.create_index("email", unique=True)
    db.users.create_index("id", unique=True)

    db.sessions.create_index("token_hash", unique=True)
    db.sessions.create_index("expires", expireAfterSeconds=0)

    db.farms.create_index("id", unique=True)
    db.farms.create_index([("user_id", 1), ("id", -1)])

    db.detections.create_index("id", unique=True)
    db.detections.create_index([("user_id", 1), ("id", -1)])

    print("MongoDB database initialized successfully")

def next_id(collection):
    result = db.counters.find_one_and_update(
        {"_id": collection},
        {"$inc": {"sequence": 1}},
        upsert=True,
        return_document=ReturnDocument.AFTER
    )

    return result["sequence"]
