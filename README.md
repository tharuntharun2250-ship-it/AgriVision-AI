# AgriVision AI

### Intelligent Agriculture and AI-Powered Crop Screening Platform

AgriVision AI is a full-stack agricultural platform combining computer vision, real-time weather forecasts, irrigation estimation and private farm management.

## Features

- Custom-trained YOLO11n crop disease detection
- Enhanced multi-scale image analysis
- Annotated images and confidence scores
- English and Tamil disease guidance
- Real-time weather forecasts
- Smart irrigation calculator
- Farm management
- User registration and authentication
- Private user records
- Detection history
- Downloadable PDF and CSV reports
- Responsive dashboard

## Supported Crops

| Crop | Classes |
|---|---:|
| Banana | 9 |
| Cauliflower | 4 |
| Chilli | 6 |
| Groundnut | 6 |
| Radish | 5 |
| Total | 30 |

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Python, FastAPI |
| AI | YOLO11n, PyTorch, CUDA |
| Database | SQLite |
| Authentication | PBKDF2, Session Tokens |
| Image Processing | OpenCV, Pillow |
| Weather | Open-Meteo API |
| Reports | jsPDF, AutoTable |

## AI Model Performance

| Metric | Held-out Test Result |
|---|---:|
| Training Epochs | 10 |
| Test Images | 2191 |
| Annotated Objects | 4305 |
| Precision | 57.4% |
| Recall | 49.5% |
| mAP50 | 52.0% |
| mAP50-95 | 35.1% |

These metrics represent object detection performance, not diagnostic accuracy. Enhanced inference has not been independently benchmarked.

## System Architecture

React Frontend -> FastAPI Backend -> YOLO11n Model

FastAPI Backend -> SQLite Database

FastAPI Backend -> Open-Meteo Weather API

React Frontend -> PDF and CSV Reports

## Local Installation

Requirements: Python 3.12, Node.js, Git and compatible model weights.

Backend setup:

    py -3.12 -m venv .venv
    .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt

Place authorized compatible model weights at:

    runs/AgriVision_v1/weights/best.pt

Start the backend:

    .\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000

Frontend setup in another terminal:

    cd client
    npm ci
    npm run dev

Frontend: http://localhost:5173

API documentation: http://127.0.0.1:8000/docs

## Security and Privacy

- Salted PBKDF2-SHA256 password hashing
- 600000 hashing iterations
- Expiring and revocable session tokens
- User-specific farm records
- User-specific detection history
- Server-side authorization

Production rate limiting and HTTPS configuration remain necessary.

## Dataset and Model Availability

Training datasets and model weights are excluded pending verification of redistribution permissions.

Private user databases are not included.

## Future Improvements

- Improve model performance
- Expand supported crops
- Independent field validation
- Cloud deployment
- Multilingual PDF reports
- Production security hardening

## Disclaimer

AgriVision AI is an experimental agricultural screening application.

Predictions are not confirmed diagnoses. Chilli detection performance is particularly limited. No detection does not establish plant health. Consult agricultural experts before selecting treatments.

## Developer

Tharun P

B.Sc. Computer Science - Vellore Institute of Technology

Full-Stack Development | Artificial Intelligence | Computer Vision

## License

AgriVision AI source code is licensed under GNU AGPL-3.0.

See LICENSE and ATTRIBUTION.md for details.
Third-party datasets remain subject to their respective terms.
