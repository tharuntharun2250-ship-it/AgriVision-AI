# 🌱 AgriVision AI – AI-Powered Crop Disease Detection & Smart Farm Management

AgriVision AI is a full-stack agricultural intelligence platform designed to help farmers identify possible crop diseases using AI, monitor crop health, manage farm records, access real-time weather forecasts and estimate irrigation requirements through a modern and responsive dashboard.

## 🌐 Live Demo

- **Live Application:** https://agri-vision-ai-pi.vercel.app
- **GitHub Repository:** https://github.com/tharuntharun2250-ship-it/AgriVision-AI
- **AI Backend:** https://huggingface.co/spaces/thala0707/AgriVision-AI
- **API Documentation:** https://thala0707-agrivision-ai.hf.space/backend/docs

## ✨ Features

### User Authentication

- User registration and login
- Secure password hashing using PBKDF2
- Bearer-token authentication
- Persistent user accounts and farm records
- Session management and logout
- User-specific dashboard and records

### AI Crop Disease Detection

- Custom-trained YOLO11n object detection model
- 30 detection classes across five supported crops
- Standard and Enhanced image analysis modes
- Crop image upload and AI-powered screening
- Detection confidence scores
- Annotated images highlighting possible crop conditions
- GPU-powered inference with implemented CPU fallback
- Experimental reliability warnings

### Supported Crops

- Banana
- Cauliflower
- Chilli
- Groundnut
- Radish

### Crop Health and Bilingual Guidance

- Information about supported diseases and pests
- Possible symptoms and general management guidance
- English and Tamil language support
- Disease-specific reliability information
- Agricultural expert consultation recommendations

### Smart Farm Management

- Add and delete farms
- Record farm names, crops and locations
- Manage cultivated area
- Persistent farm storage using MongoDB Atlas
- Farm statistics and dashboard summaries

### Weather and Irrigation

- Real-time weather information from Open-Meteo
- Seven-day weather forecasts
- Temperature, humidity, rainfall and wind information
- Location-based weather data
- Irrigation requirement estimates
- Crop growth-stage and irrigation-method considerations

### Detection History and Reports

- Save detection records
- Review previous crop analyses
- Download PDF reports
- Export detection history to CSV
- Generate farm summary reports

### User Interface

- Modern agricultural dashboard
- Responsive desktop and mobile layout
- Dedicated application sections
- User-friendly navigation
- Image upload and detection result display

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| JavaScript | Application logic |
| CSS3 | Interface styling |
| Lucide React | Icons |
| Python | Backend and AI development |
| FastAPI | REST API development |
| YOLO11n | Crop-condition object detection |
| PyTorch | Deep learning inference |
| OpenCV | Image processing |
| MongoDB Atlas | Cloud database |
| PyMongo | Database integration |
| PBKDF2 | Password hashing |
| Open-Meteo | Weather forecasting |
| jsPDF | PDF generation |
| Git and GitHub | Version control |
| Vercel | Frontend hosting |
| Hugging Face Spaces | Backend hosting |
| ZeroGPU | GPU inference |

## 🏗️ System Architecture

```text
User
  |
  v
React + Vite Frontend
      |
      v
FastAPI REST Backend
      |
      +----> User Authentication
      |           |
      |           v
      |       MongoDB Atlas
      |
      +----> YOLO11n AI Model
      |           |
      |           v
      |       GPU / CPU Inference
      |
      +----> Farm and Detection Records
      |           |
      |           v
      |       MongoDB Atlas
      |
      +----> Open-Meteo API
      |
      v
Dashboard, Disease Results and Reports
```

The frontend communicates with the FastAPI backend through REST endpoints. MongoDB provides persistent storage, the trained YOLO11n model performs image analysis, and Open-Meteo provides weather information.

## 🧠 AI Model Performance

The custom YOLO11n model was trained for 10 epochs using an audited agricultural image dataset.

| Evaluation Metric | Result |
|---|---:|
| Detection classes | 30 |
| Test images | 2,191 |
| Precision | 57.4% |
| Recall | 49.5% |
| mAP50 | 52.0% |
| mAP50–95 | 35.1% |

These are object detection metrics, not overall classification accuracy. Performance varies across classes, and the model requires further field validation.

## 📚 Training Dataset

**Dataset:** Multi-Crop Disease Dataset

**Source:** https://data.mendeley.com/datasets/6243z8r6t6/1

The dataset was audited and cleaned before training to reduce possible overlap between training and evaluation images.

See `ATTRIBUTION.md` for detailed third-party attribution and licensing caveats.

## 📁 Project Structure

```text
AgriVision-AI/
├── backend/
│   ├── auth.py
│   ├── database.py
│   ├── main.py
│   ├── enhanced_detection.py
│   ├── audit_dataset.py
│   ├── clean_dataset.py
│   └── requirements.txt
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── Auth.jsx
│   │   ├── Auth.css
│   │   ├── DiseaseGuidance.jsx
│   │   ├── DiseaseKnowledge.js
│   │   ├── IrrigationCalculator.jsx
│   │   ├── PDFReports.js
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── LICENSE
├── ATTRIBUTION.md
├── .gitignore
└── README.md
```

The training dataset, model weights, secrets and cloud-specific deployment files are excluded from this GitHub repository.

## 🚀 Getting Started

### Prerequisites

- Python 3.12
- Node.js and npm
- Git
- MongoDB Atlas
- Trained YOLO11n model weights

### 1. Clone the Repository

```powershell
git clone https://github.com/tharuntharun2250-ship-it/AgriVision-AI.git
cd AgriVision-AI
```

### 2. Backend Setup

Create a Python virtual environment:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
```

Create `backend/.env` and configure your own MongoDB credentials:

```dotenv
MONGO_URI=your_mongodb_connection_string
MONGO_DB=agrivision
```

Configure `MODEL_PATH` to point to your trained `best.pt` file.

Start the backend:

```powershell
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 3. Frontend Setup

Open another terminal:

```powershell
cd client
npm install
```

Create `client/.env`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000/api
```

Start the frontend:

```powershell
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

## 🔐 Authentication and Security

AgriVision AI implements:

- PBKDF2 password hashing
- Bearer-token authentication
- Server-side session management
- Protected API endpoints
- User-specific database records
- Environment variables for sensitive credentials

Additional production security testing and rate limiting remain future improvements.

## ☁️ Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Hugging Face Spaces |
| Database | MongoDB Atlas |
| AI Inference | Hugging Face ZeroGPU |
| Source Code | GitHub |

### Production URLs

**Frontend:** https://agri-vision-ai-pi.vercel.app

**Backend:** https://thala0707-agrivision-ai.hf.space/backend/

**API Documentation:** https://thala0707-agrivision-ai.hf.space/backend/docs

Free cloud hosting has resource and usage limits.

## ✅ Application Testing

Ten manual functional checks have passed, covering authentication, both detection modes, bilingual guidance, farm management, detection history, weather, irrigation, PDF/CSV reports and data persistence.

CPU fallback under exhausted GPU quota has been implemented but not independently verified.

## 📸 Application Screenshots

Screenshots can be added for:

- Login and registration
- Dashboard
- Disease detection
- Farm management
- Weather forecast
- Irrigation calculator
- Reports and history

## 🎯 Project Objectives

- Support AI-based crop condition screening
- Simplify farm record management
- Provide weather information and irrigation estimates
- Support English and Tamil agricultural guidance
- Demonstrate real-world full-stack AI development
- Gain practical cloud deployment experience

## 📚 Learning Outcomes

- Full-stack application development
- React and FastAPI integration
- Computer vision and YOLO training
- MongoDB database management
- User authentication
- REST API development
- Weather API integration
- PDF and CSV generation
- Cloud deployment and troubleshooting
- Dataset evaluation and model limitations

## 🔮 Future Enhancements

- Improve model performance across disease classes
- Validate results using independent farm images
- Add more supported crops
- Implement automated testing
- Improve production security
- Add yield prediction and advanced soil analysis
- Develop a mobile application

## 👨‍💻 Developer

**Tharun P**

B.Sc. Computer Science Graduate

Aspiring Full-Stack Developer

**GitHub:** https://github.com/tharuntharun2250-ship-it

## 📄 License

AgriVision AI application source code is licensed under GNU AGPL-3.0.

See `LICENSE` and `ATTRIBUTION.md` for details.

---

**AgriVision AI – Smarter crop monitoring through responsible AI.**

Built using React.js, Python, FastAPI, YOLO11n and MongoDB.