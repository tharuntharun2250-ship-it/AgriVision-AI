import os
import sqlite3
import hashlib
import hmac
import secrets
import time
import re

from pathlib import Path
from contextlib import closing
from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

DB = Path(os.getenv("DB_PATH", str(Path(__file__).resolve().parent / "agrivision.db")))
router = APIRouter(prefix="/api/auth")
bearer = HTTPBearer(auto_error=False)

def connect():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_auth():
    with closing(connect()) as conn:
        conn.executescript("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires INTEGER NOT NULL
            );
        """)

        for table in ("farms", "detections"):
            columns = [
                row["name"] for row in
                conn.execute(f"PRAGMA table_info({table})")
            ]
            if "user_id" not in columns:
                conn.execute(
                    f"ALTER TABLE {table} ADD COLUMN user_id INTEGER"
                )

            conn.execute(
                f"CREATE INDEX IF NOT EXISTS idx_{table}_user "
                f"ON {table}(user_id)"
            )

        conn.commit()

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

    with closing(connect()) as conn:
        conn.execute(
            "DELETE FROM sessions WHERE expires <= ?",
            (int(time.time()),)
        )
        conn.execute(
            "INSERT INTO sessions VALUES (?, ?, ?)",
            (
                token_hash(token),
                user["id"],
                int(time.time()) + 7 * 86400
            )
        )
        conn.commit()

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

    with closing(connect()) as conn:
        user = conn.execute("""
            SELECT users.id, users.name, users.email
            FROM sessions
            JOIN users ON users.id = sessions.user_id
            WHERE sessions.token_hash = ?
            AND sessions.expires > ?
        """, (
            token_hash(credentials.credentials),
            int(time.time())
        )).fetchone()

    if not user:
        raise HTTPException(401, "Session expired or invalid")

    return dict(user)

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

    hashed = hash_password(password)

    with closing(connect()) as conn:
        try:
            cursor = conn.execute(
                "INSERT INTO users (name,email,password) VALUES (?,?,?)",
                (name, email, hashed)
            )
            conn.commit()
        except sqlite3.IntegrityError:
            raise HTTPException(409, "Email already registered")

        user = {
            "id": cursor.lastrowid,
            "name": name,
            "email": email
        }

    return create_session(user)

@router.post("/login")
def login(data: dict):
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if len(password) > 128:
        raise HTTPException(401, "Invalid email or password")

    with closing(connect()) as conn:
        user = conn.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,)
        ).fetchone()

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
    with closing(connect()) as conn:
        conn.execute(
            "DELETE FROM sessions WHERE token_hash = ?",
            (token_hash(credentials.credentials),)
        )
        conn.commit()

    return {"message": "Logged out"}
