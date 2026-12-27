import os
from fastapi import Depends
from backend.auth import router, initialize_auth, current_user
from fastapi import Form
from backend.enhanced_detection import enhanced_predict
from pathlib import Path
from threading import Lock
from datetime import datetime, timezone
from contextlib import closing
from backend.database import db, next_id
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


    scan_id = next_id("detections")

    db.detections.insert_one({
        "id": scan_id,
        "filename": file.filename,
        "created_at": created_at,
        "results": detections,
        "user_id": user["id"]
    })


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
    return list(
        db.detections.find(
            {"user_id": user["id"]},
            {"_id": 0}
        ).sort("id", -1).limit(100)
    )

@app.get("/api/dashboard")
def dashboard(user: dict = Depends(current_user)):
    query = {"user_id": user["id"]}

    scans = db.detections.count_documents(query)
    farms = db.farms.count_documents(query)

    totals = list(db.farms.aggregate([
        {"$match": query},
        {"$group": {
            "_id": None,
            "acres": {"$sum": "$acres"}
        }}
    ]))

    acres = totals[0]["acres"] if totals else 0

    return {
        "total_scans": scans,
        "total_farms": farms,
        "total_acres": acres,
        "supported_crops": 5,
        "model_classes": 30
    }

@app.get("/api/farms")
def farms(user: dict = Depends(current_user)):
    return list(
        db.farms.find(
            {"user_id": user["id"]},
            {"_id": 0}
        ).sort("id", -1)
    )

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

    farm_id = next_id("farms")

    db.farms.insert_one({
        "id": farm_id,
        "name": name,
        "crop": crop,
        "location": location,
        "acres": acres,
        "user_id": user["id"]
    })

    return {"id": farm_id, "message": "Farm added"}

@app.delete("/api/farms/{farm_id}")
def delete_farm(farm_id: int, user: dict = Depends(current_user)):
    result = db.farms.delete_one({
        "id": farm_id,
        "user_id": user["id"]
    })

    if not result.deleted_count:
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


