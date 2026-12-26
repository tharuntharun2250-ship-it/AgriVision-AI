import cv2
import numpy as np
from PIL import ImageDraw


def overlap(a, b):
    x1 = max(a[0], b[0])
    y1 = max(a[1], b[1])
    x2 = min(a[2], b[2])
    y2 = min(a[3], b[3])

    intersection = max(0, x2-x1) * max(0, y2-y1)
    area_a = (a[2]-a[0]) * (a[3]-a[1])
    area_b = (b[2]-b[0]) * (b[3]-b[1])

    return intersection / max(
        area_a + area_b - intersection, 1e-9
    )


def enhanced_predict(
    model, image, device, test_ap,
    crop="auto", mode="enhanced"
):
    width, height = image.size
    candidates = []
    warnings = []

    preview = image.copy()
    preview.thumbnail((1024, 1024))

    gray = cv2.cvtColor(
        np.array(preview), cv2.COLOR_RGB2GRAY
    )

    sharpness = float(
        cv2.Laplacian(gray, cv2.CV_64F).var()
    )

    if sharpness < 60:
        warnings.append(
            "Image may be blurry. Try a sharper close-up."
        )

    if min(width, height) < 300:
        warnings.append(
            "Low image resolution may reduce detection quality."
        )

    def scan(source, size, offset_x=0, offset_y=0):
        result = model.predict(
            source=source,
            imgsz=size,
            conf=0.15,
            iou=0.5,
            device=device,
            max_det=100,
            verbose=False
        )[0]

        for box in result.boxes:
            class_id = int(box.cls.item())
            name = model.names[class_id]
            plant = name.split("_")[0]

            if crop != "auto" and plant != crop:
                continue

            confidence = float(box.conf.item())
            x1, y1, x2, y2 = box.xyxy[0].tolist()

            candidates.append({
                "class_id": class_id,
                "label": name,
                "crop": plant,
                "confidence": round(confidence * 100, 2),
                "test_ap50": round(test_ap[class_id] * 100, 2),
                "reliability": (
                    "Limited" if test_ap[class_id] < 0.5
                    else "Experimental"
                ),
                "bbox": [
                    max(0, x1 + offset_x),
                    max(0, y1 + offset_y),
                    min(width, x2 + offset_x),
                    min(height, y2 + offset_y)
                ]
            })

    # Standard full-image analysis
    scan(image, 416)

    if mode == "enhanced":

        # Higher-resolution analysis
        scan(image, 640)

        # Four overlapping close-up regions
        if min(width, height) >= 640:
            tw = int(width * 0.65)
            th = int(height * 0.65)

            for x in [0, width-tw]:
                for y in [0, height-th]:
                    tile = image.crop(
                        (x, y, x+tw, y+th)
                    )
                    scan(tile, 640, x, y)

    # Remove overlapping same-class predictions
    candidates.sort(
        key=lambda d: d["confidence"],
        reverse=True
    )

    merged = []

    for item in candidates:
        duplicate = any(
            item["class_id"] == old["class_id"]
            and overlap(item["bbox"], old["bbox"]) > 0.45
            for old in merged
        )

        if not duplicate:
            merged.append(item)

    # Keep uncertain predictions separate
    detections = [
        d for d in merged if d["confidence"] >= 35
    ][:50]

    uncertain = [
        d for d in merged if d["confidence"] < 35
    ][:10]

    annotated = image.copy()
    draw = ImageDraw.Draw(annotated)
    line_width = max(2, int(min(width, height)/200))

    for item in detections:
        x1, y1, x2, y2 = item["bbox"]

        color = (
            "#D99016"
            if item["reliability"] == "Limited"
            else "#16834B"
        )

        draw.rectangle(
            (x1, y1, x2, y2),
            outline=color,
            width=line_width
        )

        text = (
            item["label"].replace("_", " ")
            + f' {item["confidence"]:.1f}%'
        )

        draw.text(
            (x1+4, max(0, y1-14)),
            text,
            fill="white",
            stroke_width=2,
            stroke_fill="black"
        )

    if not detections:
        warnings.append(
            "No confident detection. Upload a close-up "
            "of an affected leaf in good lighting."
        )

    if uncertain:
        warnings.append(
            "Low-confidence candidates were excluded "
            "from the main screening results."
        )

    return detections, annotated, uncertain, warnings
