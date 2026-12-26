import os
from fastapi import Depends
from backend.auth import router, initialize_auth, current_user
from fastapi import Form
from backend.enhanced_detection import enhanced_predict
from pathlib import Path
from threading import Lock
from datetime import datetime, timezone
from contextlib import closing
import sqlite3
import json
import io
import base64
import torch
import httpx

from PIL import Image, ImageOps
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

ROOT = Path(__file__).resolve().parent.parent
MODEL_PATH = Path(os.getenv("MODEL_PATH", str(ROOT / "runs/AgriVision_v1/weights/best.pt")))
DB_PATH = Path(os.getenv("DB_PATH", str(ROOT / "backend/agrivision.db")))
DB_PATH.parent.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="AgriVision AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if origin.strip()],
    allow_methods=["*"],
    allow_headers=["*"]
)

device = 0 if torch.cuda.is_available() else "cpu"
model = YOLO(str(MODEL_PATH))
model_lock = Lock()

TEST_AP = [
    .479, .689, .426, .205, .582,
    .567, .292, .271, .655, .913,
    .465, .595, .208, .00686, .280,
    .00242, .0752, .0667, .00421, .154,
    .999, .988, .775, .899, .995,
    .985, .773, .763, .966, .531
]

def connect():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

with closing(connect()) as conn:
    conn.execute("""
        CREATE TABLE IF NOT EXISTS detections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT,
            created_at TEXT,
            results TEXT
        )
    """)

    conn.execute("""
        CREATE TABLE IF NOT EXISTS farms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            crop TEXT NOT NULL,
            location TEXT,
            acres REAL NOT NULL
        )
    """)

    conn.commit()

initialize_auth()
app.include_router(router)

@app.get("/")
def home():
    return {
        "message": "AgriVision AI is running",
        "model": "Custom YOLO11n",
        "device": "CUDA" if device == 0 else "CPU",
        "classes": len(model.names),
        "status": "experimental"
    }

@app.get("/api/model")
def model_info():
    return {
        "name": "AgriVision YOLO11n",
        "epochs": 10,
        "test_images": 2191,
        "precision": 0.574,
        "recall": 0.495,
        "map50": 0.520,
        "map50_95": 0.351,
        "classes": [
            {
                "id": int(i),
                "name": name,
                "test_ap50": TEST_AP[int(i)]
            }
            for i, name in model.names.items()
        ],
        "experimental": True
    }

@app.post("/api/detect")
def detect(
    file: UploadFile = File(...),
    crop: str = Form("auto"),
    mode: str = Form("enhanced"), user: dict = Depends(current_user)
):
    crop = crop.lower().strip()

    if crop not in {
        "auto", "banana", "groundnut",
        "chilli", "cauliflower", "radish"
    }:
        raise HTTPException(400, "Unsupported crop")

    if mode not in {"quick", "enhanced"}:
        raise HTTPException(400, "Invalid analysis mode")

    raw = file.file.read(10 * 1024 * 1024 + 1)

    if len(raw) > 10 * 1024 * 1024:
        raise HTTPException(413, "Maximum image size is 10 MB")

    try:
        image = Image.open(io.BytesIO(raw))

        if image.width * image.height > 25000000:
            raise ValueError("Image too large")

        image = ImageOps.exif_transpose(image).convert("RGB")
    except Exception:
        raise HTTPException(400, "Invalid or oversized image")

    with model_lock:
        detections, annotated, uncertain, warnings = enhanced_predict(
            model, image, device, TEST_AP,
            crop=crop, mode=mode
        )

    buffer = io.BytesIO()
    annotated.save(buffer, format="JPEG", quality=85)

    created_at = datetime.now(timezone.utc).isoformat()

    with closing(connect()) as conn:
        cursor = conn.execute(
            """INSERT INTO detections
            (filename, created_at, results, user_id)
            VALUES (?, ?, ?, ?)""",
            (
                file.filename,
                created_at,
                json.dumps(detections), user["id"]
            )
        )
        scan_id = cursor.lastrowid
        conn.commit()

    return {
        "id": scan_id,
        "detections": detections,
                "count": len(detections),
        "uncertain": uncertain,
        "warnings": warnings,
        "analysis_mode": mode,
        "selected_crop": crop,
        "annotated_image": (
            "data:image/jpeg;base64," +
            base64.b64encode(buffer.getvalue()).decode()
        ),
        "message": (
            "Possible conditions detected. Expert verification required."
            if detections else
            "No supported condition detected. This does not establish plant health."
        ),
        "experimental": True
    }

@app.get("/api/history")
def history(user: dict = Depends(current_user)):
    with closing(connect()) as conn:
        rows = conn.execute(
            "SELECT * FROM detections WHERE user_id = ? ORDER BY id DESC LIMIT 100", (user["id"],)
        ).fetchall()

    return [
        {
            **dict(row),
            "results": json.loads(row["results"])
        }
        for row in rows
    ]

@app.get("/api/dashboard")
def dashboard(user: dict = Depends(current_user)):
    with closing(connect()) as conn:
        scans = conn.execute(
            "SELECT COUNT(*) FROM detections WHERE user_id = ?", (user["id"],)
        ).fetchone()[0]

        farms = conn.execute(
            "SELECT COUNT(*) FROM farms WHERE user_id = ?", (user["id"],)
        ).fetchone()[0]

        acres = conn.execute(
            "SELECT COALESCE(SUM(acres), 0) FROM farms WHERE user_id = ?", (user["id"],)
        ).fetchone()[0]

    return {
        "total_scans": scans,
        "total_farms": farms,
        "total_acres": acres,
        "supported_crops": 5,
        "model_classes": 30
    }

@app.get("/api/farms")
def farms(user: dict = Depends(current_user)):
    with closing(connect()) as conn:
        rows = conn.execute(
            "SELECT * FROM farms WHERE user_id = ? ORDER BY id DESC", (user["id"],)
        ).fetchall()

    return [dict(row) for row in rows]

@app.post("/api/farms")
def add_farm(data: dict, user: dict = Depends(current_user)):
    name = str(data.get("name", "")).strip()
    crop = str(data.get("crop", "")).strip()
    location = str(data.get("location", "")).strip()

    try:
        acres = float(data.get("acres", 0))
        if not 0 < acres <= 1000000:
            raise ValueError()
    except (TypeError, ValueError):
        raise HTTPException(400, "Invalid farm area")

    if not name or not crop:
        raise HTTPException(400, "Farm name and crop required")

    with closing(connect()) as conn:
        cursor = conn.execute(
            """INSERT INTO farms
            (name, crop, location, acres, user_id)
            VALUES (?, ?, ?, ?, ?)""",
            (name, crop, location, acres, user["id"])
        )
        conn.commit()

    return {"id": cursor.lastrowid, "message": "Farm added"}

@app.delete("/api/farms/{farm_id}")
def delete_farm(farm_id: int, user: dict = Depends(current_user)):
    with closing(connect()) as conn:
        cursor = conn.execute(
            "DELETE FROM farms WHERE id = ? AND user_id = ?",
            (farm_id, user["id"])
        )
        conn.commit()

        if not cursor.rowcount:
            raise HTTPException(404, "Farm not found")

    return {"message": "Farm deleted"}

@app.get("/api/weather")
async def weather(latitude: float, longitude: float):
    if not (-90 <= latitude <= 90 and -180 <= longitude <= 180):
        raise HTTPException(400, "Invalid coordinates")

    try:
        async with httpx.AsyncClient(timeout=20) as client:
            response = await client.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": latitude,
                    "longitude": longitude,
                    "current": (
                        "temperature_2m,relative_humidity_2m,"
                        "precipitation,wind_speed_10m,weather_code"
                    ),
                    "daily": (
                        "temperature_2m_max,temperature_2m_min,"
                        "precipitation_sum,"
                        "precipitation_probability_max,"
                        "et0_fao_evapotranspiration"
                    ),
                    "timezone": "auto",
                    "forecast_days": 7
                }
            )
            response.raise_for_status()
            return response.json()

    except httpx.HTTPError:
        raise HTTPException(503, "Weather service unavailable")


