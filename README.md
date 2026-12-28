# AgriVision AI

AI-powered crop disease detection and smart farm management platform.

[Live Demo](https://agri-vision-ai-pi.vercel.app) |
[AI Backend](https://huggingface.co/spaces/thala0707/AgriVision-AI) |
[API Documentation](https://thala0707-agrivision-ai.hf.space/backend/docs)

## Overview

AgriVision AI combines computer vision, agricultural
analytics and cloud technology to support farmers in
crop monitoring and farm management.

## Key Features

- Custom-trained YOLO11n disease detection
- 30 detection classes across 5 crops
- Standard and enhanced image analysis
- Automatic CPU fallback for GPU quota exhaustion
- English and Tamil agricultural guidance
- Secure user authentication
- Persistent farm management
- Disease detection history
- Live weather forecasts
- Irrigation requirement estimation
- PDF and CSV report generation
- Responsive dashboard

## Supported Crops

- Banana
- Cauliflower
- Chilli
- Groundnut
- Radish

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Computer Vision | YOLO11n, PyTorch, OpenCV |
| Database | MongoDB Atlas |
| Authentication | PBKDF2, Bearer Tokens |
| Weather | Open-Meteo API |
| Frontend Hosting | Vercel |
| Backend Hosting | Hugging Face Spaces |
| GPU | ZeroGPU |

## System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend - Vercel]
    B --> C[FastAPI - Hugging Face]
    C --> D[YOLO11n Model]
    C --> E[MongoDB Atlas]
    C --> F[Open-Meteo API]
    D --> G[GPU Inference]
    D --> H[CPU Fallback]
    C --> B
```

## Model Performance

Held-out dataset evaluation:

| Metric | Result |
|---|---:|
| Training epochs | 10 |
| Detection classes | 30 |
| Test images | 2,191 |
| Precision | 57.4% |
| Recall | 49.5% |
| mAP50 | 52.0% |
| mAP50-95 | 35.1% |

These are object detection evaluation metrics,
not overall classification accuracy.

Performance varies significantly across classes.
Enhanced inference has not been independently benchmarked.

## Dataset

Multi-Crop Disease Dataset, Tamil Nadu.

Source:
https://data.mendeley.com/datasets/6243z8r6t6/1

The dataset was audited and cleaned before training
to reduce potential overlap between dataset splits.

See ATTRIBUTION.md for attribution, licensing
information and dataset limitations.

## Local Installation

Clone the repository:

```bash
git clone https://github.com/tharuntharun2250-ship-it/AgriVision-AI.git
cd AgriVision-AI
```

Create a Python 3.12 virtual environment and install
backend dependencies:

```bash
python -m venv .venv
pip install -r backend/requirements.txt
```

Activate the virtual environment before installing
dependencies or running the backend.

Configure the backend environment:

- MONGO_URI
- MONGO_DB
- MODEL_PATH
- CORS_ORIGINS

Keep database credentials private.

Obtain the trained model weights from the Hugging Face
Space, subject to the applicable licensing terms,
and configure MODEL_PATH.

Start the backend:

```bash
python -m uvicorn backend.main:app --port 8000
```

Start the frontend in a separate terminal:

```bash
cd client
npm install
npm run dev
```

Set VITE_API_URL to http://127.0.0.1:8000/api
for local development.

## Testing

All ten functional acceptance checks passed during
manual deployment testing.

CPU fallback has been implemented but has not yet
been independently verified under exhausted GPU quota.

## Limitations

- Experimental disease detection model.
- Performance varies by crop and disease class.
- Free cloud hosting has resource and usage limits.
- Irrigation calculations are approximate estimates.
- Agricultural guidance is not a confirmed diagnosis
  or a substitute for professional agricultural advice.

## Future Enhancements

- Improved model training and field validation
- Additional crop and disease classes
- Yield prediction
- Advanced soil analysis
- Mobile application
- Voice-based agricultural assistance

## Developer

Tharun P

B.Sc. Computer Science

GitHub:
https://github.com/tharuntharun2250-ship-it

## License

GNU Affero General Public License v3.0.

See LICENSE and ATTRIBUTION.md for details.
