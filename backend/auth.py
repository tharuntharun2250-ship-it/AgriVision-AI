import os
from backend.database import db, next_id, initialize_database
from pymongo.errors import DuplicateKeyError
from datetime import datetime, timezone, timedelta
import hashlib
import hmac
import secrets
import time
import re

from pathlib import Path
from contextlib import closing
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials


router = APIRouter(prefix="/api/auth")
bearer = HTTPBearer(auto_error=False)

def initialize_auth():
    initialize_database()


def hash_password(password, salt=None):
    salt = salt or secrets.token_hex(16)

    digest = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode(),
        bytes.fromhex(salt),
        600000
    ).hex()

    return salt + ":" + digest

def verify_password(password, stored):
    salt = stored.split(":")[0]
    return hmac.compare_digest(
        hash_password(password, salt), stored
    )

def token_hash(token):
    return hashlib.sha256(token.encode()).hexdigest()


def create_session(user):
    token = secrets.token_urlsafe(32)

    db.sessions.insert_one({
        "token_hash": token_hash(token),
        "user_id": user["id"],
        "expires": datetime.now(timezone.utc) + timedelta(days=7)
    })

    return {
        "token": token,
        "user": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"]
        }
    }

def current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer)
):
    if not credentials:
        raise HTTPException(401, "Please sign in")

    session = db.sessions.find_one({
        "token_hash": token_hash(credentials.credentials),
        "expires": {"$gt": datetime.now(timezone.utc)}
    })

    if not session:
        raise HTTPException(401, "Session expired or invalid")

    user = db.users.find_one(
        {"id": session["user_id"]},
        {"_id": 0, "id": 1, "name": 1, "email": 1}
    )

    if not user:
        raise HTTPException(401, "Session expired or invalid")

    return user


@router.post("/register")
def register(data: dict):
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not name or len(name) > 100:
        raise HTTPException(400, "Enter a valid name")

    if len(email) > 254 or not re.fullmatch(
        r"[^@\s]+@[^@\s]+\.[^@\s]+", email
    ):
        raise HTTPException(400, "Enter a valid email")

    if not 8 <= len(password) <= 128:
        raise HTTPException(
            400, "Password must contain 8 to 128 characters"
        )


    user = {
        "id": next_id("users"),
        "name": name,
        "email": email,
        "password": hash_password(password)
    }

    try:
        db.users.insert_one(user)
    except DuplicateKeyError:
        raise HTTPException(409, "Email already registered")

    return create_session(user)



@router.post("/login")
def login(data: dict):
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if len(password) > 128:
        raise HTTPException(401, "Invalid email or password")

    user = db.users.find_one({"email": email})

    if not user or not verify_password(password, user["password"]):
        raise HTTPException(401, "Invalid email or password")

    return create_session(user)


@router.get("/me")
def me(user=Depends(current_user)):
    return user


@router.post("/logout")
def logout(
    user=Depends(current_user),
    credentials=Depends(bearer)
):
    db.sessions.delete_one({
        "token_hash": token_hash(credentials.credentials)
    })

    return {"message": "Logged out"}
